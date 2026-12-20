
export interface PersonalInformation {
    firstName: string;
    lastName: string;
    fullName: string;

    email: string;
    phone: string;

    location: string;
    address: string;
}

export interface ProfessionalLinks {
    linkedin: string;
    github: string;
    portfolio: string;
    personalWebsite: string;
}

export interface WorkExperience {
    id: string;

    company: string;
    jobTitle: string;

    employmentType: string;
    location: string;

    startDate: string;
    endDate: string;
    isCurrent: boolean;

    description: string;
}

export interface Education {
    id: string;

    institution: string;
    degree: string;
    fieldOfStudy: string;

    location: string;

    startDate: string;
    endDate: string;

    description: string;
}

export interface UserProfile {
    id: string;

    personal: PersonalInformation;
    links: ProfessionalLinks;

    workExperience: WorkExperience[];
    education: Education[];

    createdAt: string;
    updatedAt: string;
    schemaVersion: number;
}
