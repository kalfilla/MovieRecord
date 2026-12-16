package kalfilla.movierecord.features;

import org.springframework.context.annotation.Condition;
import org.springframework.context.annotation.ConditionContext;
import org.springframework.core.type.AnnotatedTypeMetadata;

abstract class FeatureCondition implements Condition {
  private final String key;

  FeatureCondition(String name) {
    this.key = "movierecord.features." + name + ".enabled";
  }

  @Override
  public final boolean matches(ConditionContext context, AnnotatedTypeMetadata metadata) {
    return context.getEnvironment().getProperty(key, Boolean.class, false);
  }
}
