package kalfilla.movierecord.manager;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
class ManagerPage {
  @GetMapping("/manager")
  String redirect() {
    return "redirect:/manager/";
  }

  @GetMapping("/manager/")
  String page() {
    return "forward:/manager/index.html";
  }
}
