import {
    Card,
    CardContent,
    Typography,
    Box
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend
} from "recharts";


// komponent wykresu temperatury
export default function WykresTemperatury({ dane }) {

    // pobranie aktualnego motywu material ui
    const motyw = useTheme();

    // sprawdzenie aktywnego trybu kolorystycznego
    const ciemny = motyw.palette.mode === "dark";

    return (

        // kontener wykresu
        <Card sx={{ height: "100%" }}>

            <CardContent sx={{ p: 2.5 }}>

                {/* tytul wykresu */}
                <Typography
                    variant="h6"
                    sx={{
                        fontSize: 15,
                        fontWeight: 600,
                        mb: 0.5
                    }}
                >
                    Średnia miesięczna temperatura powietrza
                </Typography>

                {/* opis wykresu */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 3 }}
                >
                    Porównanie według typu obiektu
                </Typography>

                {/* obszar wykresu */}
                <Box sx={{ width: "100%", height: 300 }}>

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <LineChart
                            data={dane}
                            margin={{
                                top: 10,
                                right: 15,
                                left: 0,
                                bottom: 5
                            }}
                        >

                            {/* siatka wykresu */}
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke={motyw.palette.divider}
                                vertical={false}
                            />

                            {/* os pozioma */}
                            <XAxis
                                dataKey="okres"
                                interval={3}
                                tick={{
                                    fontSize: 11,
                                    fill: motyw.palette.text.secondary
                                }}
                                axisLine={{
                                    stroke: motyw.palette.divider
                                }}
                                tickLine={false}
                            />

                            {/* os pionowa */}
                            <YAxis
                                unit=" °C"
                                tick={{
                                    fontSize: 11,
                                    fill: motyw.palette.text.secondary
                                }}
                                axisLine={false}
                                tickLine={false}
                            />

                            {/* informacje po najechaniu na wykres */}
                            <Tooltip
                                contentStyle={{
                                    backgroundColor:
                                        motyw.palette.background.paper,
                                    border:
                                        `1px solid ${motyw.palette.divider}`,
                                    borderRadius: 4,
                                    fontSize: 12
                                }}
                                labelStyle={{
                                    color: motyw.palette.text.primary
                                }}
                                itemStyle={{
                                    color: motyw.palette.text.primary
                                }}
                                formatter={wartosc =>
                                    `${Number(wartosc).toFixed(2)} °C`
                                }
                            />

                            {/* legenda wykresu */}
                            <Legend
                                wrapperStyle={{
                                    fontSize: 12,
                                    paddingTop: 15
                                }}
                            />

                            {/* linia temperatury szklarni */}
                            <Line
                                type="monotone"
                                dataKey="szklarnia"
                                name="Szklarnie"
                                stroke={ciemny ? "#A5A9C6" : "#555875"}
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 5 }}
                            />

                            {/* linia temperatury gruntow rolnych */}
                            <Line
                                type="monotone"
                                dataKey="grunt_rolny"
                                name="Grunty rolne"
                                stroke={ciemny ? "#81BC91" : "#40865C"}
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 5 }}
                            />

                            {/* linia temperatury obszarow lesnych */}
                            <Line
                                type="monotone"
                                dataKey="obszar_lesny"
                                name="Obszary leśne"
                                stroke={ciemny ? "#C5A46B" : "#AC8545"}
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 5 }}
                            />

                        </LineChart>

                    </ResponsiveContainer>

                </Box>

            </CardContent>

        </Card>

    );
}