package com.heverhumo.cesciamigo.progress

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.progressDataStore by preferencesDataStore(name = "learning_progress")

data class LearningProgress(val xp: Int, val completedLessons: Set<String>)

class ProgressStore(private val context: Context) {
    private val xpKey = intPreferencesKey("xp")
    private val completedKey = stringSetPreferencesKey("completed_lessons")

    val progress: Flow<LearningProgress> = context.progressDataStore.data.map { preferences ->
        LearningProgress(
            xp = preferences[xpKey] ?: 0,
            completedLessons = preferences[completedKey] ?: emptySet()
        )
    }

    suspend fun completeLesson(lessonId: String, rewardXp: Int = 20) {
        context.progressDataStore.edit { preferences ->
            val completed = preferences[completedKey] ?: emptySet()
            if (lessonId !in completed) {
                preferences[completedKey] = completed + lessonId
                preferences[xpKey] = (preferences[xpKey] ?: 0) + rewardXp
            }
        }
    }
}
