package ru.axion.services;

import ru.axion.models.project.*;

import java.util.*;

public class ProcessorService {
    private ProcessorService() {
    }

    public static ServiceRes<CalculatedResult> calculate(StructureModel model) {
        try {
            validateModel(model);
        } catch (Exception e) {
            return ServiceRes.fail(null, "Модель данных проекта некорректна", e);
        }
        List<StructureNode> nodes = model.nodes();
        List<StructureBar> bars = model.bars();
        int nodeCount = nodes.size();

        Map<UUID, Integer> nodeIndexes = new HashMap<>();
        for (int i = 0; i < nodeCount; i++) nodeIndexes.put(nodes.get(i).id(), i);

        Map<UUID, Double> loads = new HashMap<>();
        for (StructureDistributedLoad load : model.distributedLoads()) {
            loads.put(load.barId(), load.value());
        }

        double[][] A = new double[nodeCount][nodeCount];
        double[] b = new double[nodeCount];

        for (StructureForce force : model.forces()) {
            int i = nodeIndexes.get(force.nodeId());
            b[i] += force.value();
        }

        for (StructureBar bar : bars) {
            int left = nodeIndexes.get(bar.startNodeId());
            int right = nodeIndexes.get(bar.endNodeId());
            double length = bar.length();
            double elastic = bar.elastic();
            double area = bar.area();
            double q = loads.getOrDefault(bar.id(), 0.0);
            double stiffness = elastic * area / length;
            A[left][left] += stiffness;
            A[right][right] += stiffness;
            A[left][right] -= stiffness;
            A[right][left] -= stiffness;

            double force = q * length / 2.0;

            b[left] += force;
            b[right] += force;
        }

        for (StructureSupport support : model.supports()) {
            int i = nodeIndexes.get(support.nodeId());
            for (int j = 0; j < nodeCount; j++) {
                A[i][j] = 0;
                A[j][i] = 0;
            }
            A[i][i] = 1;
            b[i] = 0;
        }

        try {
            double[] displacements = solve(A, b);
            List<CalculatedNode> calcNodes = new ArrayList<>();
            for (int i = 0; i < nodeCount; i++) calcNodes.add(new CalculatedNode(nodes.get(i).id(), displacements[i]));

            List<CalculatedBar> calcBars = new ArrayList<>();
            for (StructureBar bar : bars) {
                int left = nodeIndexes.get(bar.startNodeId());
                int right = nodeIndexes.get(bar.endNodeId());
                double length = bar.length();
                double elastic = bar.elastic();
                double area = bar.area();
                double q = loads.getOrDefault(bar.id(), 0.0);

                double u0 = displacements[left];
                double uL = displacements[right];

                double ea = elastic * area;

                double nx0 = (ea / length) * (uL - u0) + q * length / 2.0;
                double nx1 = -q;

                double sigmaX0 = nx0 / area;
                double sigmaX1 = nx1 / area;

                double ux1 = (uL - u0) / length + (q * length) / (2.0 * ea);
                double ux2 = -q / (2.0 * ea);

                calcBars.add(new CalculatedBar(
                        bar.id(),
                        new Polynomial(List.of(nx0, nx1, 0.0)),
                        new Polynomial(List.of(sigmaX0, sigmaX1, 0.0)),
                        new Polynomial(List.of(u0, ux1, ux2))
                ));
            }
            return ServiceRes.ok(new CalculatedResult(model.id(), calcNodes, calcBars));
        } catch (Exception e) {
            return ServiceRes.fail(null, "Ошибка вычисления матрицы для метода перемещений", e);
        }
    }

    private static double[] solve(double[][] matix, double[] vector) {
        int size = vector.length;

        if (size == 0) return new double[0];

        double[][] a = new double[size][size];
        double[] b = vector.clone();
        for (int i = 0; i < size; i++) {
            a[i] = matix[i].clone();
        }

        for (int k = 0; k < size; k++) {
            int pivotRow = k;

            for (int i = k + 1; i < size; i++) {
                if (Math.abs(a[i][k]) > Math.abs(a[pivotRow][k])) {
                    pivotRow = i;
                }
            }

            if (Math.abs(a[pivotRow][k]) <= 1e-12)
                throw new IllegalArgumentException("Система уравнений не имеет единственного решения");
            double[] temp = a[k];
            a[k] = a[pivotRow];
            a[pivotRow] = temp;

            double tempV = b[k];
            b[k] = b[pivotRow];
            b[pivotRow] = tempV;

            double pivot = a[k][k];
            for (int j = k; j < size; j++) {
                a[k][j] /= pivot;
            }
            b[k] /= pivot;
            for (int row = 0; row < size; row++) {
                if (row == k) continue;
                double factor = a[row][k];

                for (int j = k; j < size; j++) {
                    a[row][j] -= factor * a[k][j];
                }
                b[row] -= factor * b[k];
            }
        }
        return b;
    }

    private static void validateModel(StructureModel model) {
        Objects.requireNonNull(model, "Модель не может быть null");

        if (model.id() == null) throw new IllegalArgumentException("У модели отсутствует id");

        if (model.nodes() == null || model.nodes().isEmpty())
            throw new IllegalArgumentException("Модель не содержит узлов");


        if (model.bars() == null || model.bars().isEmpty())
            throw new IllegalArgumentException("Модель не содержит стержней");


        if (model.supports() == null || model.supports().isEmpty())
            throw new IllegalArgumentException("В модели отсутствуют опоры");


        Set<UUID> nodeIds = new HashSet<>();
        for (StructureNode node : model.nodes()) {
            if (!nodeIds.add(node.id())) throw new IllegalArgumentException("Обнаружены повторяющиеся узлы");
        }

        Set<UUID> barIds = new HashSet<>();
        for (StructureBar bar : model.bars()) {
            if (!barIds.add(bar.id())) throw new IllegalArgumentException("Обнаружены повторяющиеся стержни");
            if (!nodeIds.contains(bar.startNodeId()) || !nodeIds.contains(bar.endNodeId()))
                throw new IllegalArgumentException("Стержень ссылается на несуществующий узел");
            if (bar.length() <= 0 || bar.area() <= 0 || bar.elastic() <= 0)
                throw new IllegalArgumentException("Длина, площадь и модуль упругости стержня должны быть больше нуля");
        }

        for (StructureSupport support : model.supports()) {
            if (!nodeIds.contains(support.nodeId()))
                throw new IllegalArgumentException("Опора ссылается на несуществующий узел");

        }

        for (StructureForce force : model.forces()) {
            if (!nodeIds.contains(force.nodeId()))
                throw new IllegalArgumentException("Сила ссылается на несуществующий узел");
        }

        for (StructureDistributedLoad load : model.distributedLoads()) {
            if (!barIds.contains(load.barId()))
                throw new IllegalArgumentException("Распределённая нагрузка ссылается на несуществующий стержень");

        }
    }
}
