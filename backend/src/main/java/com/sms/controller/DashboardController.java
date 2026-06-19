package com.sms.controller;

import com.sms.service.CourseService;
import com.sms.service.EnrollmentService;
import com.sms.service.StudentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private StudentService studentService;

    @Autowired
    private CourseService courseService;

    @Autowired
    private EnrollmentService enrollmentService;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalStudents = studentService.getTotalStudents();
        long activeStudents = studentService.getCountByStatus("Active");
        long inactiveStudents = studentService.getCountByStatus("Inactive");
        long suspendedStudents = studentService.getCountByStatus("Suspended");
        
        long totalCourses = courseService.getTotalCourses();
        long totalEnrollments = enrollmentService.getTotalEnrollments();

        stats.put("totalStudents", totalStudents);
        stats.put("activeStudents", activeStudents);
        stats.put("inactiveStudents", inactiveStudents);
        stats.put("suspendedStudents", suspendedStudents);
        stats.put("totalCourses", totalCourses);
        stats.put("totalEnrollments", totalEnrollments);

        // Grade distribution mapping
        List<Object[]> gradeDistRaw = enrollmentService.getGradeDistribution();
        List<Map<String, Object>> gradeDist = new ArrayList<>();
        for (Object[] row : gradeDistRaw) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("grade", row[0] != null ? row[0].toString() : "Pending");
            entry.put("count", row[1]);
            gradeDist.add(entry);
        }
        stats.put("gradeDistribution", gradeDist);

        // Course enrollment mapping
        List<Object[]> courseEnrollRaw = enrollmentService.getEnrollmentCountsPerCourse();
        List<Map<String, Object>> courseEnroll = new ArrayList<>();
        for (Object[] row : courseEnrollRaw) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("courseName", row[0].toString());
            entry.put("count", row[1]);
            courseEnroll.add(entry);
        }
        stats.put("courseEnrollments", courseEnroll);

        return ResponseEntity.ok(stats);
    }
}
