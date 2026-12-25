import {
    Card,
    CardContent,
    Typography,
    Box
} from "@mui/material";

import { useTheme } from "@mui/material/styles";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Cell
} from "recharts";


// komponent wykresu wilgotnosci
export default function WykresWilgotnosci({ dane }) {

    // pobranie aktualnego motywu
    const motyw = useTheme();

    // sprawdzenie trybu kolorystycznego
    const ciemny = motyw.palette.mode === "dark";

    // przypisanie kolorow do typow obiektow
    const kolory = {
        SZKLARNIA: ciemny ? "#A5A9C6" : "#555875",
        GRUNT_ROLNY: ciemny ? "#81BC91" : "#40865C",
        OBSZAR_LESNY: ciemny ? "#C5A46B" : "#AC8545"
    };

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
                    Średnia wilgotność powietrza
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

                        <BarChart
                            data={dane}
                            margin={{
                                top: 10,
                                right: 10,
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
                                dataKey="nazwa"
                                tick={{
                                    fontSize: 11,
                                    fill: motyw.palette.text.secondary
                                }}
                                tickLine={false}
                                axisLine={{
                                    stroke: motyw.palette.divider
                                }}
                            />

                            {/* os pionowa */}
                            <YAxis
                                domain={[0, 100]}
                                unit="%"
                                tick={{
                                    fontSize: 11,
                                    fill: motyw.palette.text.secondary
                                }}
                                axisLine={false}
                                tickLine={false}
                            />

                            {/* informacje po najechaniu na slupek */}
                            <Tooltip
                                cursor={{
                                    fill: motyw.palette.action.hover
                                }}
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
                                    `${Number(wartosc).toFixed(2)}%`
                                }
                            />

                            {/* seria danych wykresu */}
                            <Bar
                                dataKey="wilgotnosc"
                                name="Średnia wilgotność"
                                radius={[3, 3, 0, 0]}
                                maxBarSize={55}
                            >

                                {/* przypisanie koloru do kazdego slupka */}
                                {dane.map(rekord => (
                                    <Cell
                                        key={rekord.typ}
                                        fill={kolory[rekord.typ]}
                                    />
                                ))}

                            </Bar>

                        </BarChart>

                    </ResponsiveContainer>

                </Box>

            </CardContent>

        </Card>

    );
}