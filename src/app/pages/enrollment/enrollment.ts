import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface EnrollmentData {
  // Student Information
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  grade: string;
  previousSchool: string;
  
  // Parent/Guardian Information
  parentFirstName: string;
  parentLastName: string;
  relationship: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  
  // Emergency Contact
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelationship: string;
  
  // Medical Information
  allergies: string;
  medications: string;
  medicalConditions: string;
  doctorName: string;
  doctorPhone: string;
  
  // Additional Information
  specialNeeds: string;
  extracurricular: string;
  heardAbout: string;
  additionalComments: string;
}

@Component({
  selector: 'app-enrollment',
  imports: [CommonModule, FormsModule],
  templateUrl: './enrollment.html',
  styleUrl: './enrollment.scss'
})
export class Enrollment {
  currentStep: number = 1;
  totalSteps: number = 5;
  
  enrollmentData: EnrollmentData = {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    grade: '',
    previousSchool: '',
    parentFirstName: '',
    parentLastName: '',
    relationship: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelationship: '',
    allergies: '',
    medications: '',
    medicalConditions: '',
    doctorName: '',
    doctorPhone: '',
    specialNeeds: '',
    extracurricular: '',
    heardAbout: '',
    additionalComments: ''
  };
  
  grades = ['Kindergarten', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 
            'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'];
  
  states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 
            'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 
            'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 
            'VA', 'WA', 'WV', 'WI', 'WY'];
  
  uploadedFiles: { [key: string]: File | null } = {
    birthCertificate: null,
    immunizationRecords: null,
    transcript: null,
    photo: null
  };
  
  agreementAccepted: boolean = false;
  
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
  
  goToStep(step: number) {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep = step;
      window.scrollTo(0, 0);
    }
  }
  
  onFileSelected(event: any, fileType: string) {
    const file = event.target.files[0];
    if (file) {
      this.uploadedFiles[fileType] = file;
    }
  }
  
  removeFile(fileType: string) {
    this.uploadedFiles[fileType] = null;
  }
  
  submitEnrollment() {
    if (!this.agreementAccepted) {
      alert('Please accept the terms and conditions to proceed.');
      return;
    }
    
    // In a real application, this would send data to a backend
    const formData = new FormData();
    
    // Add all enrollment data
    Object.keys(this.enrollmentData).forEach(key => {
      formData.append(key, (this.enrollmentData as any)[key]);
    });
    
    // Add uploaded files
    Object.keys(this.uploadedFiles).forEach(key => {
      if (this.uploadedFiles[key]) {
        formData.append(key, this.uploadedFiles[key]!);
      }
    });
    
    console.log('Enrollment Data:', this.enrollmentData);
    console.log('Uploaded Files:', this.uploadedFiles);
    
    alert('Enrollment application submitted successfully! You will receive a confirmation email shortly. (This is a demo - data is not persisted)');
    
    // Reset form
    this.currentStep = 1;
    this.enrollmentData = {} as EnrollmentData;
    this.uploadedFiles = {
      birthCertificate: null,
      immunizationRecords: null,
      transcript: null,
      photo: null
    };
    this.agreementAccepted = false;
  }
  
  getProgressPercentage(): number {
    return (this.currentStep / this.totalSteps) * 100;
  }
}
