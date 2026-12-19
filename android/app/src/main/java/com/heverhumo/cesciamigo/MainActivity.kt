package com.heverhumo.cesciamigo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Olive = Color(0xFF687B35)
private val Orange = Color(0xFFFF8A24)
private val Cyan = Color(0xFF65C8D0)
private val Ink = Color(0xFF243126)
private val Canvas = Color(0xFFF3F5E9)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { CzescAmigoApp() }
    }
}

@Composable
fun CzescAmigoApp() {
    var selected by remember { mutableStateOf("Inicio") }
    MaterialTheme(
        colorScheme = lightColorScheme(
            primary = Olive, secondary = Cyan, tertiary = Orange,
            background = Canvas, surface = Color.White, onSurface = Ink
        )
    ) {
        Scaffold(
            containerColor = Canvas,
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                    val tabs = listOf("Inicio", "Misiones", "Cursos", "Pasaporte", "Perfil")
                    val icons = listOf(Icons.Default.Home, Icons.Default.Flag, Icons.Default.School, Icons.Default.Map, Icons.Default.Person)
                    tabs.forEachIndexed { index, tab ->
                        NavigationBarItem(
                            selected = selected == tab,
                            onClick = { selected = tab },
                            icon = { Icon(icons[index], contentDescription = tab) },
                            label = { Text(tab, fontSize = 10.sp) }
                        )
                    }
                }
            }
        ) { padding ->
            when (selected) {
                "Inicio" -> HomeScreen(Modifier.padding(padding), onNavigate = { selected = it })
                "Misiones" -> SectionScreen("Misiones", "Aprende polaco en situaciones reales.", listOf("Un café en Polonia", "Buscando vivienda", "Un viaje en tren", "Tu primer día de trabajo"), Modifier.padding(padding))
                "Cursos" -> SectionScreen("Cursos", "Tu camino desde A0 hasta B2.", listOf("A0 · Primeros pasos", "A1 · Comunicación básica", "A2 · Vida cotidiana", "B1 · Independencia", "B2 · Fluidez"), Modifier.padding(padding))
                "Pasaporte" -> SectionScreen("Pasaporte de Polonia", "Explora el país y consigue sellos al aprender.", listOf("Gdańsk · Costa báltica", "Warszawa · Capital", "Kraków · Historia", "Wrocław · Cultura"), Modifier.padding(padding))
                else -> SectionScreen("Mi perfil", "Tu progreso se guardará en este dispositivo.", listOf("Progreso de aprendizaje", "Insignias", "Preferencias", "Privacidad y cuenta"), Modifier.padding(padding))
            }
        }
    }
}

@Composable
private fun HomeScreen(modifier: Modifier = Modifier, onNavigate: (String) -> Unit) {
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Text("CZEŚĆ AMIGO", color = Olive, fontWeight = FontWeight.Black, letterSpacing = 2.sp)
            Text("¡Hola! ¿Listo para aprender polaco?", fontSize = 27.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold, color = Ink)
            Text("Tu aventura en Polonia empieza aquí.", color = Ink.copy(alpha = .7f))
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Olive), shape = RoundedCornerShape(24.dp)) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("TU PROGRESO", color = Color.White.copy(alpha = .8f), fontWeight = FontWeight.Bold)
                    Text("Nivel A0 · Principiante", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    LinearProgressIndicator(progress = { 0.12f }, color = Orange, trackColor = Color.White.copy(alpha = .25f), modifier = Modifier.fillMaxWidth())
                    Text("12% completado · 0 XP", color = Color.White)
                }
            }
        }
        item { FeatureCard("Continúa aprendiendo", "Empieza con saludos y expresiones esenciales.", "Abrir curso", Orange) { onNavigate("Cursos") } }
        item { FeatureCard("Tu próxima misión", "Un café en Polonia · A0", "Ver misiones", Cyan) { onNavigate("Misiones") } }
        item { FeatureCard("Descubre Polonia", "Lugares, tradiciones y cultura.", "Abrir pasaporte", Olive) { onNavigate("Pasaporte") } }
        item {
            Text("Álex te acompaña", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Ink)
            Text("La mascota y los recursos visuales originales se integrarán en la siguiente fase de migración de assets.", color = Ink.copy(alpha = .7f))
        }
    }
}

@Composable
private fun FeatureCard(title: String, description: String, action: String, accent: Color, onClick: () -> Unit) {
    Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = Color.White)) {
        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(8.dp, 54.dp).background(accent, RoundedCornerShape(8.dp)))
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, fontWeight = FontWeight.Bold, color = Ink)
                Text(description, color = Ink.copy(alpha = .7f), fontSize = 13.sp)
                TextButton(onClick = onClick, contentPadding = PaddingValues(0.dp)) { Text(action, color = Olive) }
            }
        }
    }
}

@Composable
private fun SectionScreen(title: String, subtitle: String, items: List<String>, modifier: Modifier = Modifier) {
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Text(title, fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Ink) }
        item { Text(subtitle, color = Ink.copy(alpha = .7f)) }
        items(items.size) { index ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(18.dp)) {
                Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(items[index], Modifier.weight(1f), fontWeight = FontWeight.SemiBold, color = Ink)
                    Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Olive)
                }
            }
        }
    }
}
