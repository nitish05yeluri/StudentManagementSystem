package com.sms.service;

import com.sms.model.Student;
import com.sms.model.Enrollment;
import com.sms.repository.StudentRepository;
import com.sms.repository.EnrollmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private EnrollmentRepository enrollmentRepository;

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public List<Student> searchStudents(String query) {
        return studentRepository.findByEmailContainingIgnoreCaseOrFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(
                query, query, query);
    }

    public Optional<Student> getStudentById(Long id) {
        return studentRepository.findById(id);
    }

    @Transactional
    public Student saveStudent(Student student) {
        return studentRepository.save(student);
    }

    @Transactional
    public Student updateStudent(Long id, Student studentDetails) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found for id: " + id));

        student.setFirstName(studentDetails.getFirstName());
        student.setLastName(studentDetails.getLastName());
        student.setEmail(studentDetails.getEmail());
        student.setPhone(studentDetails.getPhone());
        student.setDob(studentDetails.getDob());
        student.setEnrollmentDate(studentDetails.getEnrollmentDate());
        student.setStatus(studentDetails.getStatus());

        return studentRepository.save(student);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found for id: " + id));
        
        // Remove all enrollments associated with this student
        List<Enrollment> enrollments = enrollmentRepository.findByStudentId(id);
        enrollmentRepository.deleteAll(enrollments);

        // Delete the student
        studentRepository.delete(student);
    }

    public long getCountByStatus(String status) {
        return studentRepository.countByStatus(status);
    }

    public long getTotalStudents() {
        return studentRepository.count();
    }
}
