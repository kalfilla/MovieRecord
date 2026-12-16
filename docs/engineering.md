# Engineering conventions

Project choices adapt the guides below. They do not imply that Spring mandates Google formatting or Angular mandates Prettier.

| Area                                                 | Policy                                                                                            | Enforcement                                                             |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Java                                                 | Google style, two spaces, 100-column target with style exceptions, explicit imports               | google-java-format 1.25.2 on JDK 21, plus wildcard import check         |
| TypeScript, JavaScript, Angular templates, CSS, SCSS | Two spaces, 100-column print target, single quotes for JS/TS, semicolons, trailing commas         | Prettier 3.6.2 in package-lock.json. Angular parser for src/app HTML    |
| JSON, YAML and Markdown                              | Two spaces, preserve prose wrapping, keep valid Mermaid                                           | Prettier, except generated and third-party files                        |
| Kotlin and SQL                                       | Four spaces. Kotlin target 120. SQL uppercase keywords, snake_case identifiers and explicit joins | EditorConfig and review. Dedicated linters pending                      |
| Repository                                           | UTF-8, LF, final newline, no trailing spaces except meaningful Markdown breaks                    | EditorConfig and Git attributes, with Windows command script exceptions |

Run commands from README.md in the matching container. Java uses Bash, curl, a verified SHA-256 digest and a per-user cache. Avoid a second Java formatter on save. VS Code tasks expose check and write modes. Use the locked local Prettier in the web environment. Formatting is separate from semantic linting. Add angular-eslint and strict compiler checks with the Angular workspace. Add Maven verification, module checks and integration tests when Spring is bootstrapped. Avoid committing format changes to applied migrations.

## References

- [Google Java Style](https://google.github.io/styleguide/javaguide.html) and [google-java-format](https://github.com/google/google-java-format)
- [Spring Boot dependency injection](https://docs.spring.io/spring-boot/reference/using/spring-beans-and-dependency-injection.html), [code structure](https://docs.spring.io/spring-boot/reference/using/structuring-your-code.html) and [Modulith checks](https://docs.spring.io/spring-modulith/reference/verification.html)
- [Angular style guide](https://angular.dev/style-guide) and [Prettier options](https://prettier.io/docs/options)
- [Kotlin conventions](https://kotlinlang.org/docs/coding-conventions.html)
