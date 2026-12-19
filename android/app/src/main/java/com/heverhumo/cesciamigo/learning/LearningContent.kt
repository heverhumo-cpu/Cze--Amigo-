package com.heverhumo.cesciamigo.learning

data class AnswerOption(val polish: String, val meaning: String)
data class Exercise(
    val prompt: String,
    val instruction: String,
    val options: List<AnswerOption>,
    val correctIndex: Int,
    val explanation: String
)
data class Lesson(
    val id: String,
    val level: String,
    val title: String,
    val description: String,
    val exercises: List<Exercise>
)

object StarterLessons {
    val a0Greetings = Lesson(
        id = "a0-greetings-01",
        level = "A0",
        title = "Primeros saludos",
        description = "Aprende a saludar y despedirte en polaco.",
        exercises = listOf(
            Exercise(
                prompt = "¿Cómo se dice «Hola» de manera informal?",
                instruction = "Elige la expresión correcta.",
                options = listOf(
                    AnswerOption("Cześć", "Hola / Chao"),
                    AnswerOption("Dziękuję", "Gracias"),
                    AnswerOption("Dobranoc", "Buenas noches")
                ),
                correctIndex = 0,
                explanation = "Cześć se usa de manera informal tanto para saludar como para despedirse."
            ),
            Exercise(
                prompt = "¿Qué significa «Dzień dobry»?",
                instruction = "Elige la traducción correcta.",
                options = listOf(
                    AnswerOption("Buenas noches", "Buenas noches"),
                    AnswerOption("Buenos días / Buen día", "Buenos días / Buen día"),
                    AnswerOption("Por favor", "Por favor")
                ),
                correctIndex = 1,
                explanation = "Dzień dobry es un saludo educado que se usa durante el día."
            ),
            Exercise(
                prompt = "¿Cómo dices «Gracias»?",
                instruction = "Elige la expresión correcta.",
                options = listOf(
                    AnswerOption("Proszę", "Por favor / De nada"),
                    AnswerOption("Przepraszam", "Disculpe / Lo siento"),
                    AnswerOption("Dziękuję", "Gracias")
                ),
                correctIndex = 2,
                explanation = "Dziękuję significa gracias. La pronunciación aproximada es dyen-KÚ-ye."
            )
        )
    )
}
