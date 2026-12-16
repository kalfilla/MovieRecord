package kalfilla.movierecord.features;

import java.lang.annotation.Documented;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import org.springframework.context.annotation.Conditional;

@Target({ElementType.TYPE, ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
@Conditional(ConditionalOnJobSubmission.Enabled.class)
public @interface ConditionalOnJobSubmission {
  final class Enabled extends FeatureCondition {
    public Enabled() {
      super("jobsubmission");
    }
  }
}
