package com.makphotography.service;

import java.io.IOException;
import java.util.Iterator;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ImageOptimizationService {

    private static final long MAX_INPUT_SIZE = 15L * 1024 * 1024;
    private static final int MAX_DIMENSION = 2560;
    private static final long MAX_PIXELS = 5_000_000L;

    /**
     * The browser optimises photographs before upload. The backend validates
     * the encoded image without decoding its full pixel raster, avoiding the
     * large heap allocations that caused Render uploads to fail.
     */
    public byte[] optimize(MultipartFile file) throws IOException {
        validateInput(file);
        validateDimensions(file);
        return file.getBytes();
    }

    private void validateInput(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Image file is required");
        }

        if (file.getSize() > MAX_INPUT_SIZE) {
            throw new IllegalArgumentException(
                "Optimised image must not exceed 15 MB");
        }

        String contentType = file.getContentType();
        if (contentType == null ||
                !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png"))) {
            throw new IllegalArgumentException(
                "Only JPEG and PNG images are supported");
        }
    }

    private void validateDimensions(MultipartFile file) throws IOException {
        try (ImageInputStream input =
                ImageIO.createImageInputStream(file.getInputStream())) {

            if (input == null) {
                throw new IllegalArgumentException(
                    "Unable to read the uploaded image");
            }

            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new IllegalArgumentException(
                    "The uploaded file is not a supported image");
            }

            ImageReader reader = readers.next();
            try {
                reader.setInput(input, true, true);

                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                long pixels = (long) width * height;

                if (width > MAX_DIMENSION || height > MAX_DIMENSION
                        || pixels > MAX_PIXELS) {
                    throw new IllegalArgumentException(
                        "Image dimensions exceed the upload limit. "
                        + "Please select the photograph through the MAK "
                        + "admin upload page so it can be optimised automatically.");
                }
            } finally {
                reader.dispose();
            }
        }
    }
}
