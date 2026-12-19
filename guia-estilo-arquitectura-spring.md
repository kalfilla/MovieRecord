# Guía de Estilo, Arquitectura y Organización de Proyectos en Java y Spring Boot

Esta guía recopila los estándares oficiales de formato, las buenas prácticas de diseño y las convenciones de arquitectura modular (incluyendo **Spring Modulith**) para aplicaciones desarrolladas con Java y Spring Boot.

---

## 1. Estándares Oficiales de Formato de Código

No existe una única guía de estilo monolítica en el ecosistema Spring, sino una combinación de convenciones de Java y herramientas oficiales de formateo automático:

* **Wiki oficial de Code Style de Spring:** Documenta las reglas seguidas por el equipo de desarrollo del núcleo de Spring. Se basa en la *Google Java Style Guide*, añadiendo reglas específicas:
  * **Orden estricto de importaciones:** `java.*`, `javax.*` / `jakarta.*`, librerías de terceros, `org.springframework.*` y, por último, importaciones estáticas (`static`).
  * **Seguridad frente a nulos:** Uso sistemático de anotaciones como `@Nullable` en parámetros y valores de retorno.
* **Spring JavaFormat:** Plugin oficial de formateo automático y Checkstyle que se integra en Maven, Gradle e IDEs (IntelliJ IDEA, Eclipse, VS Code) para aplicar automáticamente sangrías, llaves y espacios al guardar o compilar.

### Resumen de herramientas recomendadas

| Objetivo | Herramienta recomendada |
| :--- | :--- |
| **Formatear igual que el equipo de Spring** | Plugin **Spring JavaFormat** |
| **Estándar general de la industria en Java** | **Google Java Format** o **Spotless** |
| **Reglas de arquitectura y calidad** | **SonarQube** / **ArchUnit** + **Spring Modulith** |

---

## 2. Organización de Proyectos: Paquetes por Funcionalidad (*Package by Feature*)

La documentación oficial de Spring Boot recomienda agrupar las clases por **dominio o funcionalidad** en lugar de agruparlas por capas técnicas (`controllers`, `services`, `repositories`).

### Estructura de carpetas base

La clase principal anotada con `@SpringBootApplication` debe ubicarse siempre en el paquete raíz (`com.empresa.tienda`) para que el escaneo de componentes (`@ComponentScan`) funcione automáticamente.

```text
src/main/java/com/empresa/tienda/
├── TiendaApplication.java          <-- Clase principal (@SpringBootApplication)
│
├── config/                         <-- Configuraciones globales (Security, OpenAPI, Jackson)
│   └── SecurityConfig.java
│
├── shared/                         <-- Utilidades y manejo global de errores (ProblemDetail)
│   └── GlobalExceptionHandler.java
│
├── producto/                       <-- MÓDULO DE DOMINIO 1
│   ├── ProductoController.java     <-- @RestController (público)
│   ├── ProductoService.java        <-- @Service (público)
│   ├── ProductoRepository.java     <-- JpaRepository (package-private)
│   ├── Producto.java               <-- Entidad JPA (package-private)
│   ├── ProductoRequest.java        <-- DTO de entrada (Java record)
│   ├── ProductoResponse.java       <-- DTO de salida (Java record)
│   └── ProductoNotFoundException.java
│
└── pedido/                         <-- MÓDULO DE DOMINIO 2
    ├── PedidoController.java
    ├── PedidoService.java
    ├── PedidoRepository.java
    ├── Pedido.java
    └── PedidoMapper.java
```

### Reglas clave de diseño y buenas prácticas

1. **Encapsulación mediante visibilidad *package-private*:** Declara los repositorios (`interface ProductoRepository`), entidades y *mappers* sin el modificador `public`. De esta forma, solo el servicio dentro del mismo paquete puede acceder a la base de datos de ese dominio.
2. **Comunicación entre dominios:** Si `PedidoService` necesita datos de un producto, debe invocar a `ProductoService`, nunca a `ProductoRepository`.
3. **Inyección de dependencias por constructor:** Declara las dependencias como `private final` e inyéctalas mediante el constructor, evitando `@Autowired` directamente sobre los atributos.
4. **Controladores ligeros:** Mantén los `@RestController` enfocados únicamente en validar la entrada HTTP (`@Valid`) y delegar la lógica de negocio a las clases `@Service`.
5. **Inmutabilidad en DTOs con `record`:** Utiliza `record` de Java para los objetos de entrada y salida de la API. Nunca expongas entidades `@Entity` directamente en los controladores.
6. **Manejo global de errores:** Centraliza las excepciones mediante `@RestControllerAdvice` y `@ExceptionHandler` utilizando el estándar RFC 7807 (`ProblemDetail`) integrado en Spring.

### Ejemplo práctico de implementación en un dominio

#### DTO de salida (`ProductoResponse.java`)
```java
package com.empresa.tienda.producto;

import java.math.BigDecimal;

public record ProductoResponse(
    Long id,
    String nombre,
    BigDecimal precio
) {
    public static ProductoResponse from(Producto producto) {
        return new ProductoResponse(
            producto.getId(),
            producto.getNombre(),
            producto.getPrecio()
        );
    }
}
```

#### Repositorio encapsulado (`ProductoRepository.java`)
```java
package com.empresa.tienda.producto;

import org.springframework.data.jpa.repository.JpaRepository;

// Sin modificador 'public': accesible únicamente dentro del paquete 'producto'
interface ProductoRepository extends JpaRepository<Producto, Long> {
}
```

#### Servicio (`ProductoService.java`)
```java
package com.empresa.tienda.producto;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ProductoService {

    private final ProductoRepository repository;

    public ProductoService(ProductoRepository repository) {
        this.repository = repository;
    }

    public ProductoResponse buscarPorId(Long id) {
        return repository.findById(id)
                .map(ProductoResponse::from)
                .orElseThrow(() -> new ProductoNotFoundException(id));
    }
}
```

---

## 3. Arquitectura Modular Estricta con Spring Modulith

**Spring Modulith** convierte la organización por paquetes en fronteras arquitectónicas verificables mediante pruebas automatizadas.

### Estructura de paquetes con Spring Modulith

Cada subpaquete directo debajo de la clase principal se considera un **Módulo de Aplicación**. Todo lo que esté en la raíz de ese módulo constituye su **API pública**, mientras que cualquier subpaquete interno (como `internal`) queda oculto para el resto de los módulos.

```text
src/main/java/com/empresa/tienda/
├── TiendaApplication.java              <-- Raíz (@SpringBootApplication)
│
├── producto/                           <-- MÓDULO: Producto
│   ├── package-info.java               <-- (Opcional) Metadatos y dependencias permitidas
│   ├── ProductoService.java            <-- API PÚBLICA del módulo (accesible desde fuera)
│   ├── ProductoDto.java                <-- API PÚBLICA (DTO para otros módulos)
│   └── internal/                       <-- PAQUETE INTERNO (prohibido acceder desde fuera)
│       ├── Producto.java               <-- Entidad JPA oculta
│       ├── ProductoRepository.java     <-- Repositorio oculto
│       └── ProductoController.java     <-- Controlador REST (no se inyecta en otros módulos)
│
├── pedido/                             <-- MÓDULO: Pedido
│   ├── PedidoService.java              <-- API PÚBLICA
│   ├── PedidoCreadoEvent.java          <-- EVENTO PÚBLICO (publicado al crear pedido)
│   └── internal/
│       ├── Pedido.java
│       ├── PedidoRepository.java
│       └── PedidoController.java
│
└── notificacion/                       <-- MÓDULO: Notificación (desacoplado)
    └── internal/
        └── NotificacionListener.java   <-- Escucha PedidoCreadoEvent con @ApplicationModuleListener
```

### Reglas de oro en Spring Modulith

* **Fronteras estrictas (`internal`):** Si `PedidoService` intenta importar `ProductoRepository` o la entidad `Producto` (ubicados en `producto.internal`), el test de verificación arquitectónica fallará. Solo puede interactuar con `ProductoService` o `ProductoDto`.
* **Sin dependencias cíclicas:** El módulo `pedido` puede depender de `producto`, pero `producto` no puede depender de `pedido`.
* **Comunicación desacoplada por eventos:** En lugar de acoplar servicios mediante llamadas directas, un módulo publica un evento de dominio (`PedidoCreadoEvent`) y otros módulos lo escuchan de manera asíncrona y transaccional mediante `@ApplicationModuleListener`.
* **Registro persistente de eventos:** Modulith almacena los eventos publicados en una tabla de base de datos (`event_publication`) dentro de la misma transacción de negocio, garantizando reintentos automáticos en caso de fallo.

### Verificación automática y documentación de arquitectura

Añadiendo un test en `src/test/java`, Spring Modulith valida las reglas de dependencia y genera diagramas C4 / PlantUML automáticamente:

```java
package com.empresa.tienda;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

class ModulithArchitectureTest {

    ApplicationModules modules = ApplicationModules.of(TiendaApplication.class);

    @Test
    void verificarEstructuraModular() {
        // Falla el build si algún módulo accede a un paquete 'internal' de otro
        // o si existen dependencias circulares entre módulos.
        modules.verify();
    }

    @Test
    void generarDocumentacion() {
        // Genera diagramas PlantUML de los módulos en target/spring-modulith-docs
        new Documenter(modules)
                .writeModulesAsPlantUml()
                .writeIndividualModulesAsPlantUml();
    }
}
```

### Tests aislados por módulo (`@ApplicationModuleTest`)

Permite levantar y probar un único módulo de forma aislada y rápida sin cargar todo el contexto de la aplicación:

```java
package com.empresa.tienda.pedido;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.modulith.test.ApplicationModuleTest;
import org.springframework.modulith.test.Scenario;

@ApplicationModuleTest
class PedidoModuleTest {

    @Autowired
    PedidoService pedidoService;

    @Test
    void alCrearPedidoPublicaEvento(Scenario scenario) {
        scenario.stimulate(() -> pedidoService.crearPedido(/* datos */))
                .andWaitForEventOfType(PedidoCreadoEvent.class)
                .toArrive();
    }
}
```
