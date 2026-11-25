package expo.modules.assistantdictation

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import expo.modules.kotlin.Promise
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class AssistantDictationModule : Module() {
  private val main = Handler(Looper.getMainLooper())
  private var recognizer: SpeechRecognizer? = null
  private var pending: Promise? = null
  private var stopping = false
  private val deadline = Runnable { stopListening() }
  private val resultDeadline = Runnable { finish("TIMEOUT") }

  override fun definition() = ModuleDefinition {
    Name("AssistantDictation")
    Events("onDictationProcessing", "onDictationLevel")
    AsyncFunction("start") { promise: Promise ->
      main.post { startListening(promise) }
      Unit
    }
    AsyncFunction("stop") { main.post { stopListening() }; Unit }
    AsyncFunction("cancel") { main.post { finish("CANCELLED") }; Unit }
    OnActivityEntersBackground { main.post { finish("CANCELLED") } }
    OnDestroy { main.post { finish("CANCELLED") } }
  }

  private fun startListening(promise: Promise) {
    val context = appContext.reactContext
    if (pending != null || context == null || !SpeechRecognizer.isRecognitionAvailable(context)) {
      promise.resolve(mapOf("status" to "UNAVAILABLE"))
      return
    }
    pending = promise
    try {
      val active = SpeechRecognizer.createSpeechRecognizer(context)
      recognizer = active
      active.setRecognitionListener(object : RecognitionListener {
        override fun onReadyForSpeech(params: Bundle?) {}
        override fun onBeginningOfSpeech() {}
        private var lastLevelAt = 0L
        override fun onRmsChanged(rmsdB: Float) {
          val now = SystemClock.elapsedRealtime()
          if (recognizer !== active || stopping || !rmsdB.isFinite() || now - lastLevelAt < 80) return
          lastLevelAt = now
          sendEvent("onDictationLevel", mapOf("level" to ((rmsdB + 2f) / 12f).coerceIn(0f, 1f).toDouble()))
        }
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onPartialResults(partialResults: Bundle?) {}
        override fun onEvent(eventType: Int, params: Bundle?) {}
        override fun onEndOfSpeech() {
          if (recognizer === active) awaitResult()
        }
        override fun onError(error: Int) {
          if (recognizer !== active) return
          finish(when (error) {
            SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED,
            SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> "UNSUPPORTED_LANGUAGE"
            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "NO_MATCH"
            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "PERMISSION"
            else -> "UNAVAILABLE"
          })
        }
        override fun onResults(results: Bundle?) {
          if (recognizer !== active) return
          val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
            ?.firstOrNull()?.trim().orEmpty()
          if (text.isEmpty()) finish("NO_MATCH") else finish("OK", text)
        }
      })
      val request = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "vi-VN")
        .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
      main.postDelayed(deadline, 20_000)
      active.startListening(request)
    } catch (_: RuntimeException) {
      finish("UNAVAILABLE")
    }
  }

  private fun awaitResult() {
    if (stopping || recognizer == null) return
    stopping = true
    main.removeCallbacks(deadline)
    main.postDelayed(resultDeadline, 8_000)
    sendEvent("onDictationProcessing", Bundle())
  }

  private fun stopListening() {
    val active = recognizer ?: return
    if (stopping) return
    awaitResult()
    try {
      active.stopListening()
    } catch (_: RuntimeException) {
      finish("UNAVAILABLE")
    }
  }

  private fun finish(status: String, text: String = "") {
    main.removeCallbacks(deadline)
    main.removeCallbacks(resultDeadline)
    val active = recognizer
    recognizer = null
    stopping = false
    val promise = pending
    pending = null
    try {
      active?.destroy()
    } finally {
      promise?.resolve(mapOf("status" to status, "text" to text))
    }
  }
}
