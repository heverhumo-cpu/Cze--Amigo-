package com.heverhumo.cesciamigo.learning

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

data class NativeVocabulary(val word: String, val meaning: String, val pronunciation: String)
data class NativeExample(val polish: String, val translation: String, val pronunciation: String)
data class NativeQuestion(val question: String, val options: List<String>, val correct: Int, val explanation: String)
data class NativeLesson(
    val id: String,
    val title: String,
    val objective: String,
    val explanation: String,
    val vocabulary: List<NativeVocabulary>,
    val examples: List<NativeExample>,
    val questions: List<NativeQuestion>
)
data class NativeUnit(val id: String, val title: String, val description: String, val lessons: List<NativeLesson>)
data class NativeCourse(val level: String, val units: List<NativeUnit>)

object CourseCatalog {
    fun load(context: Context): Map<String, NativeCourse> {
        val raw = context.assets.open("curriculum.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        val root = JSONObject(raw)
        val result = linkedMapOf<String, NativeCourse>()
        listOf("A0", "A1", "A2", "B1", "B2").forEach { level ->
            val unitsJson = root.optJSONArray(level) ?: JSONArray()
            val units = (0 until unitsJson.length()).map { i ->
                val unit = unitsJson.getJSONObject(i)
                val lessonsJson = unit.optJSONArray("lessons") ?: JSONArray()
                val lessons = (0 until lessonsJson.length()).map { li ->
                    val lesson = lessonsJson.getJSONObject(li)
                    val vocabJson = lesson.optJSONArray("vocabulary") ?: JSONArray()
                    val vocabulary = (0 until vocabJson.length()).map { vi ->
                        val v = vocabJson.getJSONObject(vi)
                        NativeVocabulary(v.optString("word"), v.optString("meaning"), v.optString("pronunciation"))
                    }
                    val examplesJson = lesson.optJSONArray("examples") ?: JSONArray()
                    val examples = (0 until examplesJson.length()).map { ei ->
                        val e = examplesJson.getJSONObject(ei)
                        NativeExample(e.optString("polish"), e.optString("translation"), e.optString("pronunciation"))
                    }
                    val questionsJson = lesson.optJSONArray("questions") ?: JSONArray()
                    val questions = (0 until questionsJson.length()).map { qi ->
                        val q = questionsJson.getJSONObject(qi)
                        val optionsJson = q.optJSONArray("options") ?: JSONArray()
                        NativeQuestion(
                            q.optString("question"),
                            (0 until optionsJson.length()).map { oi -> optionsJson.optString(oi) },
                            q.optInt("correct", -1),
                            q.optString("explanation")
                        )
                    }
                    NativeLesson(
                        lesson.optString("id"), lesson.optString("title"),
                        lesson.optString("objective"), lesson.optString("explanation"),
                        vocabulary, examples, questions
                    )
                }
                NativeUnit(unit.optString("id"), unit.optString("title"), unit.optString("description"), lessons)
            }
            result[level] = NativeCourse(level, units)
        }
        return result
    }
}
