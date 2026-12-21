package kalfilla.movierecord;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModulithArchitectureTest {
  private final ApplicationModules modules = ApplicationModules.of(MovieRecordApplication.class);

  @Test
  void verifiesModularStructure() {
    modules.verify();
  }
}
