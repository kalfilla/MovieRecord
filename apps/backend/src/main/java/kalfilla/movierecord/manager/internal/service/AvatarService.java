package kalfilla.movierecord.manager.internal.service;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.repository.AvatarRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;

@RequiredArgsConstructor
public class AvatarService {
  static final List<String> PRESETS =
      List.of("avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5", "avatar-6");
  private static final int MAX_BYTES = 2_097_152;
  private static final int MAX_DIMENSION = 2048;
  private static final int OUTPUT_SIZE = 256;

  private final AvatarRepository repository;

  public List<String> presets() {
    return PRESETS;
  }

  public String currentAvatar(String subject) {
    return repository.findAvatar(subject);
  }

  public void selectAvatar(String subject, String avatar) {
    if (avatar == null || (!PRESETS.contains(avatar) && !"custom".equals(avatar))) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "AVATAR_INVALID",
          "Invalid avatar selection",
          Map.of("avatar", "Unknown avatar identifier"));
    }
    if ("custom".equals(avatar) && !repository.hasImage(subject)) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "AVATAR_INVALID",
          "No custom avatar image uploaded",
          Map.of("avatar", "Upload a custom image first"));
    }
    repository.upsertAvatar(subject, avatar);
  }

  public byte[] imageBytes(String subject) {
    byte[] image = repository.findImage(subject);
    if (image == null) {
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND, "AVATAR_NOT_FOUND", "Custom avatar image not found", Map.of());
    }
    return image;
  }

  public void uploadImage(String subject, MultipartFile file) {
    if (file.isEmpty()
        || file.getSize() > MAX_BYTES
        || !("image/png".equals(file.getContentType())
            || "image/jpeg".equals(file.getContentType()))) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "AVATAR_INVALID",
          "Avatar image must be a PNG or JPEG up to 2 MiB",
          Map.of());
    }
    byte[] normalized = normalizeImage(file);
    repository.upsertCustomImage(subject, normalized);
  }

  public void deleteImage(String subject) {
    repository.deleteCustomImage(subject);
  }

  byte[] normalizeImage(MultipartFile file) {
    try {
      byte[] bytes = file.getBytes();
      boolean png =
          bytes.length > 8
              && bytes[0] == (byte) 0x89
              && bytes[1] == 0x50
              && bytes[2] == 0x4e
              && bytes[3] == 0x47;
      boolean jpeg =
          bytes.length > 3
              && bytes[0] == (byte) 0xff
              && bytes[1] == (byte) 0xd8
              && bytes[2] == (byte) 0xff;
      if (!(png && "image/png".equals(file.getContentType())
          || jpeg && "image/jpeg".equals(file.getContentType()))) {
        throw new IllegalArgumentException();
      }
      try (var stream = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
        var readers = ImageIO.getImageReaders(stream);
        if (!readers.hasNext()) {
          throw new IllegalArgumentException();
        }
        var reader = readers.next();
        try {
          reader.setInput(stream, true, true);
          int w = reader.getWidth(0);
          int h = reader.getHeight(0);
          if (w < 1 || h < 1 || w > MAX_DIMENSION || h > MAX_DIMENSION) {
            throw new IllegalArgumentException();
          }
          BufferedImage source = reader.read(0);
          BufferedImage out =
              new BufferedImage(OUTPUT_SIZE, OUTPUT_SIZE, BufferedImage.TYPE_INT_RGB);
          Graphics2D g = out.createGraphics();
          int side = Math.min(w, h);
          int x = (w - side) / 2;
          int y = (h - side) / 2;
          g.drawImage(source, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE, x, y, x + side, y + side, null);
          g.dispose();
          ByteArrayOutputStream result = new ByteArrayOutputStream();
          if (!ImageIO.write(out, "png", result)) {
            throw new IllegalArgumentException();
          }
          return result.toByteArray();
        } finally {
          reader.dispose();
        }
      }
    } catch (IOException | IllegalArgumentException ex) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "AVATAR_INVALID",
          "Avatar image could not be processed",
          Map.of());
    }
  }
}
