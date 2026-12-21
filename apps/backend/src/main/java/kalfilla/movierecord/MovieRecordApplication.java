package kalfilla.movierecord;

import kalfilla.movierecord.manager.ManagerModule;
import kalfilla.movierecord.storage.StorageModule;
import kalfilla.movierecord.tv.TvModule;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.modulith.Modulithic;

@Modulithic
@SpringBootConfiguration
@EnableAutoConfiguration
@Import({TvModule.class, StorageModule.class, ManagerModule.class})
public class MovieRecordApplication {
  public static void main(String[] args) {
    SpringApplication.run(MovieRecordApplication.class, args);
  }
}
