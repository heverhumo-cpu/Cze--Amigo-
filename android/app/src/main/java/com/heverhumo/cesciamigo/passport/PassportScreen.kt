package com.heverhumo.cesciamigo.passport

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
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
                val cardElevation by animateDpAsState(if (isExpanded) 9.dp else 2.dp, label = "passport-card-elevation")
                Card(
                    modifier = Modifier.fillMaxWidth()
                        .animateContentSize()
                        .clickable { expanded = if (isExpanded) null else place.id },
                    shape = RoundedCornerShape(22.dp),
                    border = if (isExpanded) BorderStroke(1.dp, olive.copy(alpha = .35f)) else null,
                    elevation = CardDefaults.cardElevation(defaultElevation = cardElevation),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Column(Modifier.padding(17.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        if (place.image != null) {
                            Image(
                                painter = painterResource(place.image),
                                contentDescription = "Vista de ${place.city}",
                                modifier = Modifier.fillMaxWidth().height(145.dp),
                                contentScale = ContentScale.Crop
                            )
                        }
                        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier.size(58.dp).background(
                                    when (place.id) {
                                        "gdansk" -> Color(0xFFDDF2F0)
                                        "krakow" -> Color(0xFFF8E8D8)
                                        "wroclaw" -> Color(0xFFE9E2F7)
                                        "poznan" -> Color(0xFFE8EFD9)
                                        else -> Color(0xFFE5EDCF)
                                    },
                                    RoundedCornerShape(17.dp)
                                ),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    when (place.id) {
                                        "gdansk" -> "⚓"
                                        "krakow" -> "🏰"
                                        "wroclaw" -> "🌉"
                                        "poznan" -> "🐐"
                                        else -> "🏛️"
                                    },
                                    fontSize = 28.sp
                                )
                            }
                            Spacer(Modifier.width(13.dp))
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text(place.city, fontSize = 21.sp, fontWeight = FontWeight.Bold, color = ink)
                                Text(place.region, color = olive, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }
                            Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                Text(if (stamped) "✦ SELLO" else "○ PENDIENTE", color = olive, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                                Text(if (isExpanded) "⌃" else "›", color = olive, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                        Text(if (isExpanded) place.fact else place.fact.take(105) + if (place.fact.length > 105) "…" else "", color = ink.copy(alpha = .78f))
                        if (!isExpanded) {
                            Text("Toca para explorar esta ciudad", color = olive, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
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
