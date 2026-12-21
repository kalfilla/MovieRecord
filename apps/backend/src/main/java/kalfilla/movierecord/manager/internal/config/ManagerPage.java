package kalfilla.movierecord.manager.internal.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ManagerPage {
  @GetMapping("/manager")
  public String redirect() {
    return "redirect:/manager/";
  }

  @GetMapping({"/manager/", "/manager/profile", "/manager/users", "/manager/storage"})
  public String page() {
    return "forward:/manager/index.html";
  }
}
