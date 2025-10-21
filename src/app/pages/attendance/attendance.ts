import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Student {
  id: number;
  name: string;
  rollNumber: string;
  grade: string;
  status: 'present' | 'absent' | 'late' | 'excused' | null;
}

@Component({
  selector: 'app-attendance',
  imports: [CommonModule, FormsModule],
  templateUrl: './attendance.html',
  styleUrl: './attendance.scss'
})
export class Attendance implements OnInit {
  selectedDate: string = '';
  selectedGrade: string = '';
  selectedClass: string = '';
  
  grades = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 
            'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
  
  classes = ['A', 'B', 'C', 'D'];
  
  students: Student[] = [];
  
  stats = {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    total: 0,
    percentage: 0
  };

  ngOnInit() {
    // Set today's date as default
    const today = new Date();
    this.selectedDate = today.toISOString().split('T')[0];
  }

  loadStudents() {
    if (!this.selectedGrade || !this.selectedClass) {
      return;
    }

    // Sample student data - in a real app, this would come from a backend
    this.students = [
      { id: 1, name: 'Emma Johnson', rollNumber: '001', grade: this.selectedGrade, status: null },
      { id: 2, name: 'Liam Smith', rollNumber: '002', grade: this.selectedGrade, status: null },
      { id: 3, name: 'Olivia Williams', rollNumber: '003', grade: this.selectedGrade, status: null },
      { id: 4, name: 'Noah Brown', rollNumber: '004', grade: this.selectedGrade, status: null },
      { id: 5, name: 'Ava Jones', rollNumber: '005', grade: this.selectedGrade, status: null },
      { id: 6, name: 'Ethan Garcia', rollNumber: '006', grade: this.selectedGrade, status: null },
      { id: 7, name: 'Sophia Martinez', rollNumber: '007', grade: this.selectedGrade, status: null },
      { id: 8, name: 'Mason Rodriguez', rollNumber: '008', grade: this.selectedGrade, status: null },
      { id: 9, name: 'Isabella Davis', rollNumber: '009', grade: this.selectedGrade, status: null },
      { id: 10, name: 'James Wilson', rollNumber: '010', grade: this.selectedGrade, status: null },
      { id: 11, name: 'Mia Anderson', rollNumber: '011', grade: this.selectedGrade, status: null },
      { id: 12, name: 'Lucas Thomas', rollNumber: '012', grade: this.selectedGrade, status: null },
      { id: 13, name: 'Charlotte Taylor', rollNumber: '013', grade: this.selectedGrade, status: null },
      { id: 14, name: 'Benjamin Moore', rollNumber: '014', grade: this.selectedGrade, status: null },
      { id: 15, name: 'Amelia Jackson', rollNumber: '015', grade: this.selectedGrade, status: null },
    ];
    
    this.calculateStats();
  }

  markAttendance(student: Student, status: 'present' | 'absent' | 'late' | 'excused') {
    student.status = status;
    this.calculateStats();
  }

  markAll(status: 'present' | 'absent' | 'late' | 'excused') {
    this.students.forEach(student => {
      student.status = status;
    });
    this.calculateStats();
  }

  calculateStats() {
    this.stats.present = this.students.filter(s => s.status === 'present').length;
    this.stats.absent = this.students.filter(s => s.status === 'absent').length;
    this.stats.late = this.students.filter(s => s.status === 'late').length;
    this.stats.excused = this.students.filter(s => s.status === 'excused').length;
    this.stats.total = this.students.length;
    this.stats.percentage = this.stats.total > 0 
      ? Math.round((this.stats.present / this.stats.total) * 100) 
      : 0;
  }

  saveAttendance() {
    // In a real application, this would send data to a backend
    const attendanceData = {
      date: this.selectedDate,
      grade: this.selectedGrade,
      class: this.selectedClass,
      students: this.students.map(s => ({
        id: s.id,
        rollNumber: s.rollNumber,
        name: s.name,
        status: s.status
      })),
      stats: this.stats
    };
    
    console.log('Saving attendance:', attendanceData);
    alert('Attendance saved successfully! (This is a demo - data is not persisted)');
  }

  exportAttendance() {
    const data = this.students.map(s => 
      `${s.rollNumber},${s.name},${s.status || 'Not Marked'}`
    ).join('\n');
    
    const blob = new Blob([`Roll Number,Name,Status\n${data}`], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${this.selectedGrade}_${this.selectedClass}_${this.selectedDate}.csv`;
    a.click();
  }
}
