package kalfilla.movierecord.tv

import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.VideoView
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import java.net.HttpURLConnection
import java.net.URI
import java.util.concurrent.Executors
import org.json.JSONObject

class MainActivity : Activity() {
    private val worker = Executors.newSingleThreadExecutor()
    private val prefs by lazy { getSharedPreferences("receiver", MODE_PRIVATE) }
    private lateinit var screen: LinearLayout
    private lateinit var movie: VideoView
    private lateinit var title: TextView
    private lateinit var qr: ImageView
    private lateinit var input: EditText
    private var base = ""
    private var session = 0
    private var sequence = -1L
    private var state = "idle"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        screen = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setBackgroundColor(Color.rgb(8, 18, 19))
        }
        title = TextView(this).apply {
            textSize = 25f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(98, 244, 191))
        }
        input = EditText(this).apply {
            setSingleLine()
            setText(prefs.getString("base", "http://127.0.0.1:4173"))
        }
        qr = ImageView(this)
        val button = Button(this).apply {
            text = "Conectar / Reintentar"
            setOnClickListener { connect() }
        }
        movie = VideoView(this).apply {
            visibility = View.GONE
            setOnPreparedListener { it.isLooping = true }
            setOnErrorListener { _, _, _ ->
                state = "error"
                title.text = "No se puede reproducir el vídeo"
                true
            }
        }
        screen.addView(title)
        screen.addView(qr)
        screen.addView(input)
        screen.addView(button)
        screen.addView(movie, LinearLayout.LayoutParams(-1, 0, 1f))
        setContentView(screen)
        title.text = "MovieRecord   /   Servidor"
        button.requestFocus()
    }

    override fun onStart() {
        super.onStart()
        if (prefs.contains("base")) connect()
    }

    private fun connect() {
        val origin = input.text.toString().trim().trimEnd('/')
        val uri = runCatching { URI(origin) }.getOrNull()
        if (origin != "http://127.0.0.1:4173" &&
            (uri?.scheme != "https" || uri.host == null || uri.userInfo != null ||
             uri.path.isNotEmpty() || uri.query != null || uri.fragment != null)) {
            title.text = "Usa la dirección HTTPS del servidor"
            return
        }
        val run = ++session
        base = origin
        sequence = -1
        movie.stopPlayback()
        movie.visibility = View.GONE
        state = "idle"
        title.text = "Conectando…"
        qr.setImageBitmap(null)
        val token = if (prefs.getString("base", "") == origin) prefs.getString("token", null) else null
        request(run, token)
    }

    private fun request(run: Int, token: String?) {
        val origin = base
        if (movie.isPlaying) state = "playing"
        val body = JSONObject().put("action", if (token == null) "start" else "poll")
            .put("token", token).put("seq", sequence).put("status", state)
        worker.execute {
            try {
                val connection = URI("$origin/api/tv").toURL().openConnection() as HttpURLConnection
                val result = try {
                    connection.connectTimeout = 5000
                    connection.readTimeout = 5000
                    connection.instanceFollowRedirects = false
                    connection.doOutput = true
                    connection.requestMethod = "POST"
                    connection.setRequestProperty("Content-Type", "application/json")
                    connection.outputStream.use { it.write(body.toString().toByteArray()) }
                    if (connection.responseCode == 410) null
                    else JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
                } finally {
                    connection.disconnect()
                }
                val image = if (result != null && result.has("url")) {
                    val size = (resources.displayMetrics.heightPixels / 3).coerceIn(180, 640)
                    val bits = QRCodeWriter().encode(result.getString("url"), BarcodeFormat.QR_CODE, size, size)
                    val colors = IntArray(size * size) { if (bits[it % size, it / size]) Color.BLACK else Color.WHITE }
                    Bitmap.createBitmap(colors, size, size, Bitmap.Config.ARGB_8888)
                } else null
                runOnUiThread {
                    if (run != session) return@runOnUiThread
                    if (result == null) {
                        prefs.edit().remove("token").apply()
                        reset("TV desvinculada o código caducado. Pulsa Conectar.")
                        return@runOnUiThread
                    }
                    val next = token ?: result.getString("token")
                    if (result.has("code")) {
                        title.text = "MovieRecord   /   Código   " + result.getString("code")
                        if (image != null) qr.setImageBitmap(image)
                    } else {
                        if (prefs.getString("token", null) != next) {
                            prefs.edit().putString("base", origin).putString("token", next).apply()
                        }
                        qr.setImageBitmap(null)
                        title.text = "MovieRecord   /   " + result.getString("name")
                        if (sequence != result.getLong("seq")) {
                            sequence = result.getLong("seq")
                            control(result.getString("command"))
                        }
                    }
                    screen.postDelayed({ if (run == session) request(run, next) }, 1000)
                }
            } catch (_: Exception) {
                runOnUiThread { if (run == session) reset("Sin conexión. Verifica el servidor y reintenta.") }
            }
        }
    }

    private fun control(command: String) {
        when (command) {
            "play" -> {
                if (state != "paused") movie.setVideoPath("$base/sample.mp4")
                movie.visibility = View.VISIBLE
                movie.start()
                state = "loading"
            }
            "pause" -> if (state != "idle") {
                movie.pause()
                state = "paused"
            }
            else -> {
                movie.stopPlayback()
                movie.visibility = View.GONE
                state = "idle"
            }
        }
    }

    private fun reset(message: String) {
        ++session
        control("stop")
        qr.setImageBitmap(null)
        title.text = message
    }

    override fun onStop() {
        reset("MovieRecord")
        super.onStop()
    }

    override fun onDestroy() {
        worker.shutdownNow()
        super.onDestroy()
    }
}
