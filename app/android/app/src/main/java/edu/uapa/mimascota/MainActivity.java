package edu.uapa.mimascota;

import android.graphics.Color;
import android.os.Bundle;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Android 15 dibuja de borde a borde: se pinta el fondo detrás de las
        // barras del sistema con el color principal de MiMascota.
        getWindow().getDecorView().setBackgroundColor(Color.parseColor("#14665f"));
        WindowInsetsControllerCompat c =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        c.setAppearanceLightStatusBars(false);
        c.setAppearanceLightNavigationBars(false);
    }
}
