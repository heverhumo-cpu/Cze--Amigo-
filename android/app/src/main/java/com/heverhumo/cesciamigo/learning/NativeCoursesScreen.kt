package com.heverhumo.cesciamigo.learning

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.foundation.BorderStroke
import androidx.compose.ui.Alignment
import android.speech.tts.TextToSpeech
import androidx.compose.ui.platform.LocalContext
import java.util.Locale
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch

private val CourseOlive = Color(0xFF687B35)
private val CourseOrange = Color(0xFFFF8A24)
private val CourseInk = Color(0xFF243126)

@Composable
fun NativeCoursesScreen(
    modifier: Modifier = Modifier,
    catalog: Map<String, NativeCourse>,
    progressStore: ProgressStore,
    completedLessons: Set<String>
) {
    var level by remember { mutableStateOf("A0") }
    var unit by remember { mutableStateOf<NativeUnit?>(null) }
    var lesson by remember { mutableStateOf<NativeLesson?>(null) }
    var questionIndex by remember { mutableIntStateOf(-1) }
    var selectedAnswer by remember { mutableIntStateOf(-1) }
    var correctCount by remember { mutableIntStateOf(0) }
    var finished by remember { mutableStateOf(false) }
    var activeWord by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                engine?.language = Locale("pl", "PL")
            }
        }
        speech = engine
        onDispose {
            speech?.stop()
            speech?.shutdown()
            speech = null
        }
    }
    val course = catalog[level]

    fun resetLesson() {
        lesson = null
        questionIndex = -1
        selectedAnswer = -1
        correctCount = 0
        finished = false
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(13.dp)
    ) {
        if (lesson == null && unit == null) {
            item { Text("Cursos", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = CourseInk) }
            item { Text("Contenido original de Cześć Amigo · seis unidades por nivel.", color = CourseInk.copy(alpha = .7f)) }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("A0", "A1", "A2", "B1", "B2").forEach { value ->
                        FilterChip(
                            selected = level == value,
                            onClick = { level = value },
                            label = { Text(value, fontWeight = FontWeight.SemiBold) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = Color(0xFFE5EDCF),
                                selectedLabelColor = CourseOlive,
                                containerColor = Color.White,
                                labelColor = CourseInk
                            ),
                            border = FilterChipDefaults.filterChipBorder(
                                enabled = true,
                                selected = level == value,
                                borderColor = CourseOlive.copy(alpha = .35f),
                                selectedBorderColor = CourseOlive.copy(alpha = .55f)
                            )
                        )
                    }
                }
            }
            item { Text(course?.let { "${it.units.size} unidades disponibles" } ?: "Cargando nivel…", color = CourseOlive, fontWeight = FontWeight.Bold) }
            course?.units?.forEach { currentUnit ->
                item(key = currentUnit.id) {
                    val cardElevation by animateDpAsState(if (unit?.id == currentUnit.id) 8.dp else 2.dp, label = "unit-card-elevation")
                    Card(
                        modifier = Modifier.fillMaxWidth().clickable { unit = currentUnit },
                        shape = RoundedCornerShape(22.dp),
                        border = BorderStroke(1.dp, CourseOlive.copy(alpha = .10f)),
                        elevation = CardDefaults.cardElevation(defaultElevation = cardElevation),
                        colors = CardDefaults.cardColors(containerColor = Color.White)
                    ) {
                        Row(Modifier.fillMaxWidth().padding(17.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                            Text(currentUnit.title, fontWeight = FontWeight.Bold, color = CourseInk, fontSize = 17.sp)
                            Text(currentUnit.description, color = CourseInk.copy(alpha = .72f), fontSize = 13.sp)
                            Text("${currentUnit.lessons.size} lecciones", color = CourseOlive, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                            }
                            Text("›", color = CourseOlive, fontSize = 28.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        } else if (lesson == null) {
            item {
                TextButton(onClick = { unit = null }) { Text("← Volver a unidades") }
                Text(unit?.title.orEmpty(), fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                Text(unit?.description.orEmpty(), color = CourseInk.copy(alpha = .7f))
            }
            unit?.lessons?.forEach { currentLesson ->
                item(key = currentLesson.id) {
                    val done = currentLesson.id in completedLessons
                    Card(
                        modifier = Modifier.fillMaxWidth().clickable {
                            lesson = currentLesson
                            questionIndex = -1
                            selectedAnswer = -1
                            correctCount = 0
                            finished = false
                        },
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(20.dp),
                        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp)
                    ) {
                        Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(currentLesson.title, fontWeight = FontWeight.Bold, color = CourseInk)
                                Text(currentLesson.objective, color = CourseInk.copy(alpha = .7f), fontSize = 13.sp)
                                Text(if (done) "COMPLETADA" else "ABRIR LECCIÓN", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                            }
                            Text(if (done) "✓" else "›", color = CourseOlive, fontSize = 22.sp)
                        }
                    }
                }
            }
        } else {
            val current = lesson!!
            item {
                TextButton(onClick = { resetLesson() }) { Text("← Volver a lecciones") }
                Text("$level · ${current.title}", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                Text(current.objective, color = CourseInk.copy(alpha = .75f))
            }
            if (questionIndex == -1 && !finished) {
                item { Text("APRENDE", color = CourseOlive, fontWeight = FontWeight.Bold, letterSpacing = 1.sp) }
                item { Text(current.explanation, color = CourseInk, lineHeight = 23.sp) }
                item { Text("Vocabulario", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = CourseInk) }
                current.vocabulary.forEach { word ->
                    item(key = "vocab-${word.word}") {
                        val isActive = activeWord == word.word
                        Card(
                            modifier = Modifier.fillMaxWidth().clickable {
                                activeWord = word.word
                                speech?.speak(word.word, TextToSpeech.QUEUE_FLUSH, null, word.word)
                            },
                            colors = CardDefaults.cardColors(
                                containerColor = if (isActive) Color(0xFFF0F5E3) else Color.White
                            ),
                            border = BorderStroke(
                                if (isActive) 1.5.dp else 1.dp,
                                if (isActive) CourseOlive.copy(alpha = .65f) else CourseOlive.copy(alpha = .12f)
                            ),
                            shape = RoundedCornerShape(20.dp),
                            elevation = CardDefaults.cardElevation(defaultElevation = if (isActive) 4.dp else 1.dp)
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(start = 17.dp, top = 15.dp, bottom = 15.dp, end = 12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text(word.word, fontWeight = FontWeight.Bold, fontSize = 21.sp, color = CourseInk)
                                    Text(word.meaning, color = CourseInk.copy(alpha = .82f), fontSize = 16.sp)
                                    if (word.pronunciation.isNotBlank()) {
                                        Text("Cómo suena: ${word.pronunciation}", color = CourseOlive, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                                    }
                                    Text(if (isActive) "Reproduciendo / toca para repetir" else "Toca la tarjeta para escuchar", color = CourseInk.copy(alpha = .55f), fontSize = 11.sp)
                                }
                                IconButton(onClick = {
                                    activeWord = word.word
                                    speech?.speak(word.word, TextToSpeech.QUEUE_FLUSH, null, word.word)
                                }) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar ${word.word}", tint = CourseOlive)
                                }
                            }
                        }
                    }
                }
                item {
                    Text("Ejemplos", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                    Text("Escucha la frase completa y relaciona su significado.", color = CourseInk.copy(alpha = .65f), fontSize = 13.sp)
                }
                current.examples.forEach { example ->
                    item(key = "example-${example.polish}") {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Color.White),
                            border = BorderStroke(1.dp, CourseOlive.copy(alpha = .12f)),
                            shape = RoundedCornerShape(18.dp)
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text(example.polish, fontWeight = FontWeight.Bold, color = CourseInk, fontSize = 17.sp)
                                    Text(example.translation, color = CourseInk.copy(alpha = .78f))
                                    if (example.pronunciation.isNotBlank()) Text("Pronunciación: ${example.pronunciation}", color = CourseOlive, fontSize = 12.sp)
                                }
                                IconButton(onClick = {
                                    speech?.speak(example.polish, TextToSpeech.QUEUE_FLUSH, null, example.polish)
                                }) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar frase", tint = CourseOlive)
                                }
                            }
                        }
                    }
                }
                item {
                    Button(
                        onClick = { questionIndex = 0 },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = CourseOrange)
                    ) { Text("Comenzar ejercicios", color = Color.White) }
                }
            } else if (finished) {
                item { Text("¡Lección completada!", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseOlive) }
                item { Text("Respuestas correctas: $correctCount de ${current.questions.size}.", color = CourseInk) }
                item {
                    val alreadyDone = current.id in completedLessons
                    Button(
                        onClick = {
                            if (!alreadyDone) scope.launch { progressStore.completeLesson(current.id, 20) }
                            resetLesson()
                        },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(containerColor = CourseOrange)
                    ) { Text(if (alreadyDone) "Volver · XP ya recibido" else "Guardar progreso · +20 XP") }
                }
            } else {
                val q = current.questions[questionIndex]
                item {
                    LinearProgressIndicator(
                        progress = { (questionIndex + if (selectedAnswer >= 0) 1 else 0).toFloat() / current.questions.size },
                        modifier = Modifier.fillMaxWidth(),
                        color = CourseOlive
                    )
                    Text("Pregunta ${questionIndex + 1} de ${current.questions.size}", color = CourseOlive, fontWeight = FontWeight.Bold)
                    Text(q.question, fontSize = 21.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                }
                q.options.forEachIndexed { index, option ->
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth().clickable(enabled = selectedAnswer == -1) {
                                selectedAnswer = index
                                if (index == q.correct) correctCount++
                            },
                            colors = CardDefaults.cardColors(
                                containerColor = if (selectedAnswer == index) {
                                    if (index == q.correct) Color(0xFFE1F2D8) else Color(0xFFFBE4DF)
                                } else Color.White
                            ),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Text(option, Modifier.fillMaxWidth().padding(16.dp), color = CourseInk, fontWeight = FontWeight.Medium)
                        }
                    }
                }
                if (selectedAnswer >= 0) {
                    item {
                        Text(if (selectedAnswer == q.correct) "¡Correcto!" else "La respuesta correcta es: ${q.options.getOrNull(q.correct).orEmpty()}", color = CourseOlive, fontWeight = FontWeight.Bold)
                        Text(q.explanation, color = CourseInk.copy(alpha = .8f))
                    }
                    item {
                        Button(
                            onClick = {
                                if (questionIndex < current.questions.lastIndex) {
                                    questionIndex++
                                    selectedAnswer = -1
                                } else {
                                    finished = true
                                }
                            },
                            modifier = Modifier.fillMaxWidth(),
                            colors = ButtonDefaults.buttonColors(containerColor = CourseOrange)
                        ) { Text(if (questionIndex < current.questions.lastIndex) "Siguiente" else "Ver resultado") }
                    }
                }
            }
        }
    }
}
