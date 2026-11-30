package com.makphotography.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import net.coobird.thumbnailator.Thumbnails;

@Service
public class ImageOptimizationService {

    private static final long MAX_INPUT_SIZE =
            60L * 1024 * 1024;

    private static final long MAX_OUTPUT_SIZE =
            9L * 1024 * 1024;

    private static final int[] DIMENSIONS = {
        2560, 2048, 1600, 1280
    };

    private static final double[] QUALITIES = {
        0.85, 0.75, 0.65, 0.55
    };

    public byte[] optimize(MultipartFile file)
            throws IOException {

        validateInput(file);

        byte[] optimizedImage = null;

        for (int dimension : DIMENSIONS) {

            for (double quality : QUALITIES) {

                ByteArrayOutputStream output =
                        new ByteArrayOutputStream();

                Thumbnails.of(file.getInputStream())
                    .size(dimension, dimension)
                    .outputFormat("jpg")
                    .outputQuality(quality)
                    .imageType(
                        java.awt.image.BufferedImage.TYPE_INT_RGB
                    )
                    .toOutputStream(output);

                optimizedImage = output.toByteArray();

                if (optimizedImage.length <= MAX_OUTPUT_SIZE) {
                    return optimizedImage;
                }
            }
        }

        throw new IllegalArgumentException(
            "Unable to optimize image below 9 MB. "
            + "Please use a smaller image."
        );
    }

    private void validateInput(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                "Image file is required");
        }

        if (file.getSize() > MAX_INPUT_SIZE) {
            throw new IllegalArgumentException(
                "Original image must not exceed 60 MB");
        }

        String contentType = file.getContentType();

        if (contentType == null ||
                !(contentType.equalsIgnoreCase("image/jpeg")
                || contentType.equalsIgnoreCase("image/png"))) {

            throw new IllegalArgumentException(
                "Only JPEG and PNG images are supported");
        }
    }
}