package kalfilla.movierecord;

import kalfilla.movierecord.manager.ManagerModule;
import kalfilla.movierecord.tv.Televisions;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;

@SpringBootConfiguration
@EnableAutoConfiguration
@Import({Televisions.class, ManagerModule.class})
public class MovieRecordApplication {
  public static void main(String[] args) {
    SpringApplication.run(MovieRecordApplication.class, args);
  }
}
