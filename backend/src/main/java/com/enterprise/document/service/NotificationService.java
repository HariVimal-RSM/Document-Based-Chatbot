package com.enterprise.document.service;

import com.enterprise.document.entity.Notification;
import com.enterprise.document.entity.User;
import com.enterprise.document.repository.NotificationRepository;
import com.enterprise.document.dto.NotificationDto;
import com.enterprise.document.exception.ResourceNotFoundException;
import com.enterprise.document.exception.UnauthorizedException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public void createNotification(User user, String message, String type) {
        Notification notification = Notification.builder()
                .user(user)
                .message(message)
                .type(type)
                .isRead(false)
                .build();
        notificationRepository.save(notification);
    }

    public List<NotificationDto> getNotificationsForUser(User user) {
        if (user == null || user.getId() == null) {
            log.warn("Notification query rejected: authenticated user or user ID is missing");
            throw new UnauthorizedException("Authenticated user is required.");
        }
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<NotificationDto> getUnreadNotificationsForUser(User user) {
        if (user == null || user.getId() == null) {
            log.warn("Unread notification query rejected: authenticated user or user ID is missing");
            throw new UnauthorizedException("Authenticated user is required.");
        }
        log.debug("Fetching unread notifications for user id={} username={}", user.getId(), user.getUsername());
        return notificationRepository.findByUserIdAndIsReadOrderByCreatedAtDesc(user.getId(), false).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long notificationId, User user) {
        if (user == null || user.getId() == null) {
            throw new UnauthorizedException("Authenticated user is required.");
        }
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found: " + notificationId));
        if (notification.getUser() == null || notification.getUser().getId() == null
                || !notification.getUser().getId().equals(user.getId())) {
            throw new UnauthorizedException("You are not authorized to update this notification.");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(User user) {
        if (user == null || user.getId() == null) {
            throw new UnauthorizedException("Authenticated user is required.");
        }
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadOrderByCreatedAtDesc(user.getId(), false);
        for (Notification notification : unread) {
            notification.setRead(true);
        }
        notificationRepository.saveAll(unread);
        log.debug("Marked {} notifications as read for user id={}", unread.size(), user.getId());
    }

    private NotificationDto mapToDto(Notification notification) {
        if (notification == null) {
            return null;
        }
        return NotificationDto.builder()
                .id(notification.getId())
                .message(notification.getMessage())
                .type(notification.getType())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}
