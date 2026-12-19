package com.heverhumo.cesciamigo.missions

import com.heverhumo.cesciamigo.R

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.layout.ContentScale
import android.speech.tts.TextToSpeech
import java.util.Locale
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch

private data class Mission(
    val id: String,
    val title: String,
    val setting: String,
    val lines: List<Pair<String, String>>,
    val reward: Int
)

private val missions = listOf(
    Mission("mission-cafe", "Un café en Polonia", "Pide una bebida y algo para comer.", listOf(
        "Dzień dobry!" to "¡Buenos días!",
        "Poproszę kawę." to "Un café, por favor.",
        "Ile płacę?" to "¿Cuánto pago?"
    ), 15),
    Mission("mission-housing", "Buscando vivienda", "Pregunta por un apartamento.", listOf(
        "Szukam mieszkania." to "Estoy buscando un apartamento.",
        "Ile wynosi czynsz?" to "¿Cuánto es el alquiler?",
        "Czy mieszkanie jest umeblowane?" to "¿El apartamento está amueblado?"
    ), 15),
    Mission("mission-train", "Un viaje en tren", "Compra un billete y encuentra tu tren.", listOf(
        "Poproszę bilet do Gdańska." to "Un billete a Gdańsk, por favor.",
        "Z którego peronu?" to "¿De qué andén?",
        "O której odjeżdża pociąg?" to "¿A qué hora sale el tren?"
    ), 15),
    Mission("mission-work", "Tu primer día de trabajo", "Aprende expresiones útiles en el trabajo.", listOf(
        "Gdzie mam pracować?" to "¿Dónde tengo que trabajar?",
        "Czy możesz mi pomóc?" to "¿Puedes ayudarme?",
        "Rozumiem." to "Entiendo."
    ), 15)
)

@Composable
fun MissionsScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val store = remember { ProgressStore(context) }
    val progress by store.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))
    var active by remember { mutableStateOf<Mission?>(null) }
    var step by remember { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) engine?.language = Locale("pl", "PL")
        }
        speech = engine
        onDispose { speech?.stop(); speech?.shutdown(); speech = null }
    }

    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        if (active == null) {
            item { Text("Misiones", fontSize = 28.sp, fontWeight = FontWeight.Bold) }
            item { Text("Practica polaco en situaciones de la vida real. Cada misión completada se recompensa una sola vez.", color = Color.DarkGray) }
            item { Text("Progreso: ${missions.count { it.id in progress.completedLessons }} de ${missions.size} · ${progress.xp} XP", color = Color(0xFF687B35), fontWeight = FontWeight.SemiBold) }
            items(missions.size) { i ->
                val mission = missions[i]
                val done = mission.id in progress.completedLessons
                val imageRes = when (mission.id) {
                    "mission-cafe" -> R.drawable.mission_cafeteria
                    "mission-housing" -> R.drawable.mission_housing
                    "mission-train" -> R.drawable.mission_train
                    "mission-work" -> R.drawable.mission_work
                    else -> R.drawable.mission_shopping
                }
                val elevation by animateDpAsState(if (active?.id == mission.id) 8.dp else 3.dp, label = "mission-card-elevation")
                Card(
                    modifier = Modifier.fillMaxWidth().animateContentSize().clickable { active = mission; step = 0 },
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, Color(0xFF687B35).copy(alpha = .10f)),
                    elevation = CardDefaults.cardElevation(defaultElevation = elevation),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Row(Modifier.padding(18.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Text(mission.title, fontWeight = FontWeight.Bold)
                            Text(mission.setting, color = Color.DarkGray, fontSize = 13.sp)
                            Text(if (done) "COMPLETADA" else "+${mission.reward} XP", color = Color(0xFF687B35), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                        Image(
                            painter = painterResource(imageRes),
                            contentDescription = mission.title,
                            modifier = Modifier.size(88.dp).clip(RoundedCornerShape(16.dp)),
                            contentScale = ContentScale.Crop
                        )
                        Icon(if (done) Icons.Default.CheckCircle else Icons.Default.PlayArrow, contentDescription = null, tint = Color(0xFF687B35))
                    }
                }
            }
        } else {
            val mission = active!!
            item {
                TextButton(onClick = { active = null }) { Icon(Icons.Default.ArrowBack, null); Text("Volver a misiones") }
                Text(mission.title, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                Text(mission.setting, color = Color.DarkGray)
                LinearProgressIndicator(progress = { (step + 1).toFloat() / mission.lines.size }, modifier = Modifier.fillMaxWidth())
            }
            item {
                Text("Expresión ${step + 1} de ${mission.lines.size}", color = Color(0xFF687B35), fontWeight = FontWeight.Bold)
                Text(mission.lines[step].first, fontSize = 23.sp, fontWeight = FontWeight.Bold)
                Text(mission.lines[step].second, fontSize = 17.sp, color = Color.DarkGray)
                TextButton(onClick = { speech?.speak(mission.lines[step].first, TextToSpeech.QUEUE_FLUSH, null, "mission-${mission.id}-${step}") }) {
                    Text("🔊 Escuchar pronunciación")
                }
            }
            item {
                Button(
                    onClick = {
                        if (step < mission.lines.lastIndex) step++ else {
                            scope.launch { store.completeLesson(mission.id, mission.reward) }
                            active = null
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFF8A24))
                ) { Text(if (step < mission.lines.lastIndex) "Siguiente expresión" else "Completar misión") }
            }
            if (mission.id in progress.completedLessons) {
                item { Text("Ya completaste esta misión. Puedes repetirla, pero no recibirás XP adicional.", color = Color(0xFF687B35), fontSize = 13.sp) }
            }
        }
    }
}
