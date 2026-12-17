import { ChildProcess, spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import { createInterface, Interface } from 'node:readline';

import { JavaProcessConfig } from './java-process.config.js';


import type { JavaProcessEvents, JavaProcessState } from './java-process.types.js';


const Config = JavaProcessConfig;

export class JavaProcessManager extends EventEmitter<JavaProcessEvents> {
    private process: ChildProcess | null = null;
    private stdout: Interface | null = null;
    private stopping = false;
    private currentState: JavaProcessState = 'stopped';
    private restartTimer: NodeJS.Timeout | null = null;

    get state(): JavaProcessState {
        return this.currentState;
    }

    get isReady(): boolean {
        return this.currentState === 'ready';
    }

    private setState(state: JavaProcessState) {
        if (this.currentState === state) return;
        this.currentState = state;
        this.emit('state-change', state);
    }

    start() {
        if (this.process || this.isReady || this.stopping) return;
        if (this.state !== 'restarting') this.setState('starting');

        if (!fs.existsSync(Config.cwd)) fs.mkdirSync(Config.cwd, { recursive: true });
        const process: ChildProcess = spawn(
            Config.javaPath,
            [
                '-jar', Config.jarPath,
                Config.cwd
            ],
            {
                cwd: Config.cwd,
                stdio: ['pipe', 'pipe', 'pipe'],
                windowsHide: true
            }
        )
        this.process = process;

        process.on('spawn', async () => {
            if (this.process !== process) return;
            this.setState('ready');
        })

        process.on('error', e => console.log(`\x1bm[31m[AXION JAVA]\x1b[0m ${e}`));

        process.on('close', () => {
            if (this.process !== process) return;
            this.process = null;
            this.stdout?.close();
            this.stdout = null;
            this.emit('exit');

            if (this.stopping) return this.setState('stopped');
            this.restart()
        })

        process.stdout?.setEncoding('utf8');

        this.stdout = createInterface({
            input: process.stdout!,
            crlfDelay: Infinity
        })

        this.stdout.on('line', (line) => {
            this.emit('message', line);
        });

        process.stderr?.on('data', (chunk: Buffer) => {
            console.log(`\x1b[34m[AXION JAVA]\x1b[0m ${chunk.toString('utf-8')}`)
        })
    }

    send(message: string) {
        const stdin = this.process?.stdin;
        if (!stdin || !stdin.writable) throw new Error('Java процесс не запущен! Невозможна запись в stdin');
        stdin.write(`${message}\n`);
    }

    stop() {
        if (this.stopping) return;

        this.stopping = true;

        if (this.restartTimer) {
            clearTimeout(this.restartTimer);
            this.restartTimer = null;
        }

        this.process?.kill();
        this.setState('stopped');
    }

    private restart() {
        if (this.stopping || this.restartTimer) return;
        this.setState('restarting');

        this.restartTimer = setTimeout(() => {
            this.restartTimer = null;
            this.start();
        }, Config.restartDelay);

    }
}