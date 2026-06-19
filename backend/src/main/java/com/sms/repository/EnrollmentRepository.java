package com.sms.repository;

import com.sms.model.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    List<Enrollment> findByStudentId(Long studentId);
    List<Enrollment> findByCourseId(Long courseId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);

    @Query("SELECT e.grade, COUNT(e) FROM Enrollment e WHERE e.grade IS NOT NULL GROUP BY e.grade")
    List<Object[]> getGradeDistribution();

    @Query("SELECT e.course.name, COUNT(e) FROM Enrollment e GROUP BY e.course.name")
    List<Object[]> getEnrollmentCountsPerCourse();
}
