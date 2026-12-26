package kalfilla.movierecord.manager.internal.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ManagerPage {
  @GetMapping("/manager")
  public String redirect() {
    return "redirect:/manager/";
  }

  @GetMapping({
    "/manager/",
    "/manager/profile",
    "/manager/users",
    "/manager/storage",
    "/manager/jobs",
    "/manager/masters",
    "/manager/libraries",
    "/manager/collections",
    "/manager/viewer-profiles",
    "/manager/viewer",
    "/manager/system-health",
    "/manager/design-system"
  })
  public String page() {
    return "forward:/manager/index.html";
  }
}
