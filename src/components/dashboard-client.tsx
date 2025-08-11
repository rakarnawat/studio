
'use client';

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from "@/components/ui/chart";
import { PieChart, Pie, Cell } from "recharts";

type ChartData = {
    name: string;
    value: number;
    fill: string;
}

type DashboardClientProps = {
    chartData: ChartData[];
    chartConfig: ChartConfig;
}

export function DashboardClient({ chartData, chartConfig }: DashboardClientProps) {
    return (
        <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square max-h-[300px]"
        >
            <PieChart>
            <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
            />
            <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                strokeWidth={5}
            >
                {chartData.map((entry, index) => (
                <Cell
                    key={`cell-${index}`}
                    fill={entry.fill}
                />
                ))}
            </Pie>
            </PieChart>
        </ChartContainer>
    );
}

