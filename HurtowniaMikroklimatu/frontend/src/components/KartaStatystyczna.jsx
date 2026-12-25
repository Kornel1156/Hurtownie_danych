import {
    Card,
    CardContent,
    Box,
    Typography
} from "@mui/material";


// uniwersalny komponent karty statystycznej
export default function KartaStatystyczna({
    tytul,
    wartosc,
    opis,
    ikona
}) {

    return (

        // kontener karty
        <Card
            sx={{
                height: "100%"
            }}
        >

            {/* zawartosc karty */}
            <CardContent
                sx={{
                    p: 2.5,
                    "&:last-child": {
                        pb: 2.5
                    }
                }}
            >

                {/* naglowek karty */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        mb: 2
                    }}
                >

                    {/* tytul statystyki */}
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 500,
                            color: "text.primary"
                        }}
                    >
                        {tytul}
                    </Typography>

                    {/* ikona statystyki */}
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            color: "primary.main"
                        }}
                    >
                        {ikona}
                    </Box>

                </Box>

                {/* wartosc statystyki */}
                <Typography
                    variant="h4"
                    sx={{
                        fontSize: 28,
                        fontWeight: 700,
                        mb: 1,
                        fontVariantNumeric: "tabular-nums"
                    }}
                >
                    {typeof wartosc === "number"
                        ? wartosc.toLocaleString("pl-PL")
                        : wartosc}
                </Typography>

                {/* dodatkowy opis statystyki */}
                <Typography
                    variant="body2"
                    color="text.secondary"
                >
                    {opis}
                </Typography>

            </CardContent>

        </Card>

    );
}