export interface NavLinkItem {
  id: string;
  label: string;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  location: string;
  role: string;
  period: string;
  telemetryTag: string;
  bullets: string[];
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectItem {
  id: string;
  code: string;
  title: string;
  period: string;
  telemetryTag: string;
  stackTags: string[];
  bullets: string[];
  links?: ProjectLink[];
}

export type SkillCategoryId =
  | 'languages'
  | 'hardware'
  | 'tools'
  | 'protocols';

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  code: string;
  accent: 'forest' | 'violet' | 'olive' | 'lavender';
  items: string[];
}

export interface EducationItem {
  id: string;
  code: string;
  degree: string;
  institution: string;
  details: string;
  metaTag: string;
}

export type InquiryType =
  | 'R&D Collaboration'
  | 'Project Inquiry'
  | 'Engineering Role'
  | 'General';

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
];

export const HERO_DATA = {
  eyebrow: 'EMBEDDED SYSTEMS // FIRMWARE // SENSOR FUSION',
  name: 'Aditi Roy',
  headline:
    'Building mission-critical embedded systems, real-time firmware, and sensor fusion.',
  subHeadline:
    '4th-Year Electronics & Telecommunications Engineering Undergraduate at KIIT-DU, Bhubaneswar focused on embedded C/C++, real-time operating systems, and sensor fusion.',
  statusSpecs: [
    { label: 'MCU / RTOS', value: 'STM32, ESP32, FreeRTOS' },
    { label: 'TELEMETRY', value: 'LoRaWAN, MQTT, BLE' },
    { label: 'LOCATION', value: 'Kolkata / Bhubaneswar' },
  ],
};

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'treonz',
    organization: 'TreOnz (OPC) Pvt. Ltd.',
    location: 'Kolkata',
    role: 'Firmware Development Internship',
    period: "May '26 – June '26",
    telemetryTag: 'C // LINUX // FREERTOS // EKF',
    bullets: [
      'Developed a unified peripheral management framework in C for Linux and FreeRTOS to handle physical/virtual sensors, actuators, and sensor fusion architecture.',
      'Built compass, gyroscope, and pulse sensor drivers and integrated them into an Extended Kalman Filter (EKF) service for non-satellite location estimation.',
    ],
  },
  {
    id: 'nus',
    organization: 'National University of Singapore (NUS)',
    location: 'Singapore',
    role: 'AI-Powered Analytics, Global Immersion Program',
    period: "June '25",
    telemetryTag: 'POWER BI // ORANGE // ML ANALYTICS',
    bullets: [
      "Completed intermediate AI-Powered Business Analytics course certified by NUS SoC's Dean.",
      'Built an insurance cross-selling predictive model; led dataset cleaning, Power BI dashboards, EDA visualizations, and French vehicle regulation research.',
      'Evaluated Logistic Regression, Random Forest, and Naïve Bayes in Orange across AUC, F1, and MCC.',
    ],
  },
  {
    id: 'mindteck',
    organization: 'Mindteck Ltd.',
    location: 'Bangalore',
    role: 'Firmware Development Internship',
    period: "May '25 – June '25",
    telemetryTag: 'STM32 // LORAWAN // TTN',
    bullets: [
      'Developed LoRaWAN firmware in C on STM32 Nucleo WL55JC1 under a Senior Architect in the Electronic Design Services team.',
      'Worked with LoRaWAN PHY/MAC layers, device classes, and Enless Wireless industrial testing workflows; flashed and validated 6 firmware projects from scratch and verified end-to-end cloud telemetry via The Things Network (TTN).',
    ],
  },
  {
    id: 'eduskills',
    organization: 'EduSkills Foundation (AICTE / Microchip Technology)',
    location: 'Virtual',
    role: 'Embedded Systems Development Intern',
    period: "Oct '24 – Dec '24",
    telemetryTag: 'EMBEDDED C // BLE // AZURE IOT',
    bullets: [
      'Completed a 10-week program covering embedded C, callbacks, Azure IoT sensor nodes, BLE deployment, and motor control.',
    ],
  },
];

export const PROJECT_ITEMS: ProjectItem[] = [
  {
    id: 'sensor-virtualisation',
    code: 'PRJ-01',
    title: 'Sensor Simulation and Digital Virtualisation Framework',
    period: "July '26 – Nov '26",
    telemetryTag: 'MQTT // QT6 // C++',
    stackTags: ['Linux / WSL', 'C++', 'MQTT', 'Qt6 / QML', 'QtGraph'],
    bullets: [
      'Linux/WSL C++ edge runtime with a custom MQTT client class and interactive Qt6/QML interface for modeling virtual devices and simulated sensor signals.',
      'Dual-mode telemetry streaming for real-time QtGraph waveform rendering and CSV dataset generation for Deep Learning pipelines, plus a closed-loop rule engine dispatching tagged hardware actuation commands (e.g., PWM pin control).',
    ],
    links: [
      {
        label: 'DeviceVirtual',
        href: 'https://github.com/irisie24/DeviceVirtual',
      },
      {
        label: 'DeviceVirtualUI',
        href: 'https://github.com/irisie24/DeviceVirtualUI',
      },
    ],
  },
  {
    id: 'autonomous-rover',
    code: 'PRJ-02',
    title: 'Autonomous Industrial Rover with Intelligent Predictive Routing',
    period: "Nov '25 – Mar '26",
    telemetryTag: 'ATMEGA328P // PWM // QT C++',
    stackTags: ['ATMEGA328P', 'MQ-2 / HC-SR04', '12V Power', 'HC-05 BLE', 'ThingSpeak'],
    bullets: [
      'Led ATMEGA328P schematic and circuit design with independent power rails, level-shifted logic protection, and a 12V power budget.',
      'Built MQ-2 gas and HC-SR04 ultrasonic firmware with real-time PWM obstacle avoidance, plus an IoT gateway using HC-05 Bluetooth relayed via a custom Qt C++ Android app to ThingSpeak.',
    ],
    links: [
      {
        label: 'RoboPatrol',
        href: 'https://github.com/irisie24/RoboPatrol',
      },
      {
        label: 'RoboSensor',
        href: 'https://github.com/irisie24/RoboSensor',
      },
    ],
  },
  {
    id: 'wearable-aqi',
    code: 'PRJ-03',
    title: 'Wearable AQI Tracker',
    period: "Nov '25 – Feb '26",
    telemetryTag: 'STM32 // 20HZ // ADC',
    stackTags: ['STM32 F303RE', 'MQ-02', 'REES52 PPG', '16x Oversampling', 'EPA AQI'],
    bullets: [
      'Solo-designed wearable health monitoring band on STM32 Nucleo F303RE interfacing MQ-02 gas and REES52 pulse sensors via ADC.',
      'Implemented 16x oversampling, EPA-standard PPM-to-AQI conversion, and a 20Hz dynamic threshold PPG beat-detection algorithm with real-time LED alerts.',
    ],
  },
  {
    id: 'indoor-plant-watering',
    code: 'PRJ-04',
    title: 'Automated Indoor Plant Monitoring & Watering Setup',
    period: "Oct '24 – Nov '24",
    telemetryTag: 'ESP // TASMOTA // TELEMETRY',
    stackTags: ['ESP / Tasmota', 'DHT11', 'NodeMCU', 'LilyGo-T', 'ThingSpeak'],
    bullets: [
      'Smart home-farming prototype integrating soil moisture (custom reverse-scale calibration) and DHT11 sensors via ESP/Tasmota.',
      'Explored NodeMCU and LilyGo-T for on-device visualization and routed remote telemetry to ThingSpeak (extensible to ThingsBoard).',
    ],
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: 'languages',
    label: 'Languages',
    code: 'CAT-01',
    accent: 'forest',
    items: ['C', 'C++', 'Python'],
  },
  {
    id: 'hardware',
    label: 'Hardware',
    code: 'CAT-02',
    accent: 'violet',
    items: [
      '8051 Microcontroller',
      'ATMega328 (Arduino UNO)',
      'ESP32',
      'STM32',
      'PIC16',
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    code: 'CAT-03',
    accent: 'olive',
    items: [
      'Linux',
      'GIT',
      'Visual Studio Code',
      'STM32Cube',
      'MPLAB X IDE',
      'Platform.io',
      'Power BI',
    ],
  },
  {
    id: 'protocols',
    label: 'Protocols & Frameworks',
    code: 'CAT-04',
    accent: 'lavender',
    items: [
      'FreeRTOS',
      'MQTT',
      'LoRaWAN',
      'BLE',
      'Qt6/QML',
      'EKF/Sensor Fusion',
      'PWM',
      'ADC',
    ],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: 'kiit',
    code: 'EDU-01',
    degree: 'B.Tech, Electronics & Telecommunications',
    institution: 'School of Electronics Engineering, KIIT-DU',
    details: 'Graduating 2027 · 8th Semester',
    metaTag: 'UNDERGRADUATE // ECE',
  },
  {
    id: 'kv',
    code: 'EDU-02',
    degree: 'Secondary & Senior Secondary',
    institution: 'Kendriya Vidyalaya, Salt Lake No. 1, Kolkata',
    details: 'CBSE Class 12: 75% · Class 10: 93%',
    metaTag: 'CBSE // KOLKATA',
  },
];

export const INQUIRY_TYPES: InquiryType[] = [
  'R&D Collaboration',
  'Project Inquiry',
  'Engineering Role',
  'General',
];

export const CONTACT_INFO = {
  email: 'aditi.roy.24.08@gmail.com',
  linkedin: 'https://www.linkedin.com/in/aditi-roy-596496225/',
  github: 'https://github.com/irisie24',
  location: 'Kolkata / Bhubaneswar, India',
};
