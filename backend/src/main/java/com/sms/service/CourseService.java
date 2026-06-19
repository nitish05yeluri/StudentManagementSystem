package com.sms.service;

import com.sms.model.Course;
import com.sms.model.Enrollment;
import com.sms.repository.CourseRepository;
import com.sms.repository.EnrollmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    public List<Course> searchCourses(String query) {
        return courseRepository.findByNameContainingIgnoreCaseOrCodeContainingIgnoreCase(query, query);
    }

    public Optional<Course> getCourseById(Long id) {
        return courseRepository.findById(id);
    }

    public Optional<Course> getCourseByCode(String code) {
        return courseRepository.findByCode(code);
    }

    @Transactional
    public Course saveCourse(Course course) {
        if (courseRepository.findByCode(course.getCode()).isPresent()) {
            throw new RuntimeException("Course code already exists: " + course.getCode());
        }
        return courseRepository.save(course);
    }

    @Transactional
    public Course updateCourse(Long id, Course courseDetails) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found for id: " + id));

        // Check if code is changing and already exists
        if (!course.getCode().equals(courseDetails.getCode())) {
            if (courseRepository.findByCode(courseDetails.getCode()).isPresent()) {
                throw new RuntimeException("Course code already exists: " + courseDetails.getCode());
            }
        }

        course.setCode(courseDetails.getCode());
        course.setName(courseDetails.getName());
        course.setDescription(courseDetails.getDescription());
        course.setCredits(courseDetails.getCredits());
        course.setInstructor(courseDetails.getInstructor());

        return courseRepository.save(course);
    }

    @Transactional
    public void deleteCourse(Long id) {
        Course course = courseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Course not found for id: " + id));

        // Remove all enrollments associated with this course
        List<Enrollment> enrollments = enrollmentRepository.findByCourseId(id);
        enrollmentRepository.deleteAll(enrollments);

        courseRepository.delete(course);
    }

    public long getTotalCourses() {
        return courseRepository.count();
    }
}
