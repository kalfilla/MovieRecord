package kalfilla.movierecord;

import kalfilla.movierecord.catalog.CatalogModule;
import kalfilla.movierecord.jobs.JobsModule;
import kalfilla.movierecord.manager.ManagerModule;
import kalfilla.movierecord.security.SecurityModule;
import kalfilla.movierecord.storage.StorageModule;
import kalfilla.movierecord.viewer.ViewerModule;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Import;
import org.springframework.modulith.Modulithic;

@Modulithic
@SpringBootApplication
@ComponentScan(useDefaultFilters = false)
@Import({
  SecurityModule.class,
  StorageModule.class,
  JobsModule.class,
  CatalogModule.class,
  ViewerModule.class,
  ManagerModule.class
})
public class MovieRecordApplication {
  public static void main(String[] args) {
    SpringApplication.run(MovieRecordApplication.class, args);
  }
}
