import { Permissions } from '@/constants/permissions';

export interface Module {
  id: string;
  name: string;
  ability?: Permissions[]; // Update the type of ability to an array of Permissions
}

export interface Application {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  modules: Module[];
}

export const APPLICATIONS: Application[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'View dashboard',
    modules: [
      {
        id: 'dashboard',
        name: 'Dashboard',
        ability: [Permissions.READ],
      },
    ],
  },
  {
    id: 'places',
    name: 'Places',
    description: 'Places',
    modules: [
      {
        id: 'places',
        name: 'Places',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ]
      },
      {
        id: 'list',
        name: 'List',
        ability: [
          Permissions.READ,
        ]
      }
    ]
  },
  {
    id: 'user-management',
    name: 'User Management',
    description: 'Manage users and roles',
    modules: [
      {
        id: 'users',
        name: 'Users',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
          Permissions.RESET_PASSWORD,
        ],
      },
      {
        id: 'roles',
        name: 'Roles',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ],
      },
      {
        id: 'offices',
        name: 'Offices',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ],
      },
    ],
  },
  {
    id: 'teacher-management',
    name: 'Teacher Management',
    description: 'Manage teachers',
    modules: [
      {
        id: 'teachers',
        name: 'Teachers',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
          Permissions.RESET_PASSWORD,
        ],
      }
    ]
  },
  {
    id: 'course-management',
    name: 'Course Management',
    description: 'Course Management',
    modules: [
      {
        id: 'courses',
        name: 'Courses',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE
        ],
      },
      {
        id: 'categories',
        name: 'Course Category',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE
        ],
      },
      {
        id: 'statuses',
        name: 'Course Status',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE
        ],
      }
    ]
  },
  {
    id: 'courses',
    name: 'Courses',
    description: 'Courses',
    modules: [
      {
        id: 'courses',
        name: 'Courses',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ]
      }
    ]
  },
  {
    id: 'documentations',
    name: 'Documentations',
    description: 'Documentations',
    modules: [
      {
        id: 'documentations',
        name: 'Documentations',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ]
      }
    ]
  },
  {
    id: 'course-students',
    name: 'Course Students',
    description: 'Course Students',
    modules: [
      {
        id: 'course-students',
        name: 'Course Students',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE,
        ]
      }
    ]
  },
  {
    id: 'documentation-management',
    name: 'Documentation Management',
    description: 'Documentation Management',
    modules: [
      {
        id: 'documentations',
        name: 'Documentations',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE
        ],
      },
    ]
  },
  {
    id: 'students',
    name: 'Students',
    description: 'Students',
    modules: [
      {
        id: 'students',
        name: 'Students',
        ability: [
          Permissions.CREATE,
          Permissions.READ,
          Permissions.UPDATE,
          Permissions.DELETE
        ],
      },
    ]
  },
  {
    id: 'file-upload',
    name: 'File Upload',
    description: 'File Upload',
    modules: [
      {
        id: 'file-upload',
        name: 'File Upload',
        ability: [
          Permissions.CREATE
        ],
      },
    ]
  },
  {
    id: 's3',
    name: 'File Upload',
    description: 'File Upload',
    modules: [
      {
        id: 'file-upload',
        name: 'File Upload',
        ability: [
          Permissions.CREATE
        ],
      },
      {
        id: 'download-file',
        name: 'File Upload',
        ability: [
          Permissions.READ
        ],
      },
    ]
  },
];