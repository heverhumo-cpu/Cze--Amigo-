package com.heverhumo.cesciamigo.passport

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.heverhumo.cesciamigo.R
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch

private data class PassportPlace(
    val id: String,
    val city: String,
    val region: String,
    val fact: String,
    val phrase: String,
    val translation: String,
    val image: Int? = null
)

private val places = listOf(
    PassportPlace("warszawa", "Warszawa", "Mazowieckie", "La capital de Polonia. El casco antiguo fue reconstruido después de la Segunda Guerra Mundial y hoy es Patrimonio de la Humanidad.", "Gdzie jest centrum?", "¿Dónde está el centro?", R.drawable.poland_warsaw),
    PassportPlace("gdansk", "Gdańsk", "Pomorskie · Mar Báltico", "Ciudad portuaria junto al Báltico, conocida por su arquitectura histórica, el ámbar y el paseo junto al río Motława.", "Gdzie jest morze?", "¿Dónde está el mar?"),
    PassportPlace("krakow", "Kraków", "Małopolskie", "Antigua capital real. Su plaza del mercado, el castillo de Wawel y el barrio de Kazimierz forman parte de su identidad cultural.", "Poproszę bilet do Krakowa.", "Un billete a Cracovia, por favor."),
    PassportPlace("wroclaw", "Wrocław", "Dolnośląskie", "Una ciudad de puentes e islas sobre el río Odra. Es famosa por sus pequeñas figuras de gnomos repartidas por las calles.", "Szukam rynku.", "Estoy buscando la plaza del mercado."),
    PassportPlace("poznan", "Poznań", "Wielkopolskie", "Conocida por sus cabritos mecánicos del ayuntamiento y por el rogale świętomarcińskie, un dulce tradicional.", "Czy to jest blisko?", "¿Está cerca?")
)

private val olive = Color(0xFF687B35)
private val ink = Color(0xFF243126)

@Composable
fun PassportScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val store = remember { ProgressStore(context) }
    val progress by store.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))
    val scope = rememberCoroutineScope()
    var expanded by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text("Pasaporte de Polonia", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = ink)
            Text("Descubre ciudades, aprende expresiones y reúne sellos en tu pasaporte.", color = ink.copy(alpha = .72f))
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = olive), shape = RoundedCornerShape(20.dp)) {
                Column(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("TU PASAPORTE", color = Color.White.copy(alpha = .8f), fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                    Text("${progress.passportStamps.size} de ${places.size} sellos", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                    LinearProgressIndicator(
                        progress = { progress.passportStamps.size.toFloat() / places.size },
                        modifier = Modifier.fillMaxWidth(),
                        color = Color(0xFFFF8A24),
                        trackColor = Color.White.copy(alpha = .25f)
                    )
                    Text("+10 XP por cada ciudad descubierta", color = Color.White)
                }
            }
        }
        places.forEach { place ->
            item(key = place.id) {
                val stamped = place.id in progress.passportStamps
                val isExpanded = expanded == place.id
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                        if (place.image != null) {
                            Image(
                                painter = painterResource(place.image),
                                contentDescription = "Vista de ${place.city}",
                                modifier = Modifier.fillMaxWidth().height(145.dp),
                                contentScale = ContentScale.Crop
                            )
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(Modifier.weight(1f)) {
                                Text(place.city, fontSize = 21.sp, fontWeight = FontWeight.Bold, color = ink)
                                Text(place.region, color = olive, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }
                            Text(if (stamped) "✦ SELLO" else "○ PENDIENTE", color = olive, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                        Text(if (isExpanded) place.fact else place.fact.take(105) + if (place.fact.length > 105) "…" else "", color = ink.copy(alpha = .78f))
                        TextButton(onClick = { expanded = if (isExpanded) null else place.id }) {
                            Text(if (isExpanded) "Mostrar menos" else "Descubrir ciudad")
                        }
                        if (isExpanded) {
                            HorizontalDivider()
                            Text("Polaco en esta ciudad", fontWeight = FontWeight.Bold, color = ink)
                            Text(place.phrase, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = olive)
                            Text(place.translation, color = ink.copy(alpha = .75f))
                            Button(
                                onClick = { scope.launch { store.collectPassportStamp(place.id) } },
                                enabled = !stamped,
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFF8A24))
                            ) { Text(if (stamped) "Sello conseguido" else "Conseguir sello · +10 XP") }
                        }
                    }
                }
            }
        }
    }
}
