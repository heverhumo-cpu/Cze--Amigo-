package com.heverhumo.cesciamigo.learning

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class StarterLessonsTest {
    @Test fun starterLessonHasValidAnswerIndexes() {
        StarterLessons.a0Greetings.exercises.forEach { exercise ->
            assertTrue(exercise.correctIndex in exercise.options.indices)
        }
    }

    @Test fun starterLessonContainsThreeExercises() {
        assertEquals(3, StarterLessons.a0Greetings.exercises.size)
    }
}
