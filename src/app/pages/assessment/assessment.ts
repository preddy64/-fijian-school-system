import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Student {
  id: string;
  name: string;
  grade: string;
  dateOfBirth: string;
}

interface AssessmentArea {
  category: string;
  skills: Skill[];
}

interface Skill {
  name: string;
  rating: number;
  notes: string;
}

interface AssessmentRecord {
  student: Student;
  assessmentDate: string;
  assessor: string;
  term: string;
  academicYear: string;
  areas: AssessmentArea[];
  overallComments: string;
  strengthsAreas: string;
  improvementAreas: string;
  recommendations: string;
}

@Component({
  selector: 'app-assessment',
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment.html',
  styleUrl: './assessment.scss'
})
export class Assessment {
  currentStep: number = 1;
  totalSteps: number = 3;
  
  // Student information
  student: Student = {
    id: '',
    name: '',
    grade: '',
    dateOfBirth: ''
  };
  
  // Assessment metadata
  assessmentDate: string = new Date().toISOString().split('T')[0];
  assessor: string = '';
  term: string = '';
  academicYear: string = '2024-2025';
  
  grades = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 
            'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
  
  terms = ['First Term', 'Second Term', 'Third Term', 'Fourth Term'];
  
  // Assessment areas with skills
  assessmentAreas: AssessmentArea[] = [
    {
      category: 'Academic Development',
      skills: [
        { name: 'Reading Comprehension', rating: 0, notes: '' },
        { name: 'Written Expression', rating: 0, notes: '' },
        { name: 'Mathematical Reasoning', rating: 0, notes: '' },
        { name: 'Problem Solving', rating: 0, notes: '' },
        { name: 'Critical Thinking', rating: 0, notes: '' }
      ]
    },
    {
      category: 'Social-Emotional Development',
      skills: [
        { name: 'Self-Regulation', rating: 0, notes: '' },
        { name: 'Peer Interaction', rating: 0, notes: '' },
        { name: 'Empathy & Kindness', rating: 0, notes: '' },
        { name: 'Conflict Resolution', rating: 0, notes: '' },
        { name: 'Emotional Expression', rating: 0, notes: '' }
      ]
    },
    {
      category: 'Physical Development',
      skills: [
        { name: 'Fine Motor Skills', rating: 0, notes: '' },
        { name: 'Gross Motor Skills', rating: 0, notes: '' },
        { name: 'Hand-Eye Coordination', rating: 0, notes: '' },
        { name: 'Physical Fitness', rating: 0, notes: '' },
        { name: 'Self-Care Skills', rating: 0, notes: '' }
      ]
    },
    {
      category: 'Communication Skills',
      skills: [
        { name: 'Verbal Expression', rating: 0, notes: '' },
        { name: 'Listening Comprehension', rating: 0, notes: '' },
        { name: 'Non-Verbal Communication', rating: 0, notes: '' },
        { name: 'Presentation Skills', rating: 0, notes: '' },
        { name: 'Language Development', rating: 0, notes: '' }
      ]
    },
    {
      category: 'Work Habits & Behavior',
      skills: [
        { name: 'Task Completion', rating: 0, notes: '' },
        { name: 'Time Management', rating: 0, notes: '' },
        { name: 'Organization', rating: 0, notes: '' },
        { name: 'Following Directions', rating: 0, notes: '' },
        { name: 'Classroom Participation', rating: 0, notes: '' }
      ]
    },
    {
      category: 'Creative & Artistic Expression',
      skills: [
        { name: 'Artistic Skills', rating: 0, notes: '' },
        { name: 'Musical Ability', rating: 0, notes: '' },
        { name: 'Creative Thinking', rating: 0, notes: '' },
        { name: 'Imagination & Innovation', rating: 0, notes: '' },
        { name: 'Performance & Expression', rating: 0, notes: '' }
      ]
    }
  ];
  
  // Overall assessment comments
  overallComments: string = '';
  strengthsAreas: string = '';
  improvementAreas: string = '';
  recommendations: string = '';
  
  ratingLabels = [
    'Not Observed',
    'Emerging',
    'Developing',
    'Proficient',
    'Advanced'
  ];
  
  round(value: number): number {
    return Math.round(value);
  }
  
  nextStep() {
    if (this.currentStep < this.totalSteps) {
      this.currentStep++;
      window.scrollTo(0, 0);
    }
  }
  
  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo(0, 0);
    }
  }
  
  getRatingLabel(rating: number): string {
    return this.ratingLabels[rating] || 'Not Rated';
  }
  
  getRatingColor(rating: number): string {
    const colors = ['#9e9e9e', '#ff9800', '#2196F3', '#4CAF50', '#9C27B0'];
    return colors[rating] || '#9e9e9e';
  }
  
  calculateCategoryAverage(area: AssessmentArea): number {
    const ratings = area.skills.map(s => s.rating).filter(r => r > 0);
    if (ratings.length === 0) return 0;
    return ratings.reduce((a, b) => a + b, 0) / ratings.length;
  }
  
  calculateOverallAverage(): number {
    const allRatings = this.assessmentAreas
      .flatMap(area => area.skills.map(s => s.rating))
      .filter(r => r > 0);
    if (allRatings.length === 0) return 0;
    return allRatings.reduce((a, b) => a + b, 0) / allRatings.length;
  }
  
  getProgressPercentage(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }
  
  saveAssessment() {
    const assessment: AssessmentRecord = {
      student: this.student,
      assessmentDate: this.assessmentDate,
      assessor: this.assessor,
      term: this.term,
      academicYear: this.academicYear,
      areas: this.assessmentAreas,
      overallComments: this.overallComments,
      strengthsAreas: this.strengthsAreas,
      improvementAreas: this.improvementAreas,
      recommendations: this.recommendations
    };
    
    console.log('Assessment Record:', assessment);
    
    // In a real application, this would save to a backend
    const blob = new Blob([JSON.stringify(assessment, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `assessment_${this.student.name.replace(/\s+/g, '_')}_${this.assessmentDate}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    alert('Assessment saved successfully!');
  }
  
  printAssessment() {
    window.print();
  }
  
  resetAssessment() {
    if (confirm('Are you sure you want to reset this assessment? All data will be lost.')) {
      this.currentStep = 1;
      this.student = { id: '', name: '', grade: '', dateOfBirth: '' };
      this.assessmentDate = new Date().toISOString().split('T')[0];
      this.assessor = '';
      this.term = '';
      this.assessmentAreas.forEach(area => {
        area.skills.forEach(skill => {
          skill.rating = 0;
          skill.notes = '';
        });
      });
      this.overallComments = '';
      this.strengthsAreas = '';
      this.improvementAreas = '';
      this.recommendations = '';
      window.scrollTo(0, 0);
    }
  }
}
