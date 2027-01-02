pipeline{
    agent any
    stages{
        stage('git clone'){
            steps{
                git branch: 'main', credentialsId: 'expense_tracker_github_crediencial', url: 'https://github.com/Jey1622/Expenses_tracker.git'
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm install'
            }
        }

        stage('Run Test Cases') {
            steps {
                bat 'npm test'
            }
        }
        
        stage('Build React Vite') {
            steps {
                bat 'npm run build'
            }
        }

        stage('Verify Build') {
            steps {
                bat 'if exist dist (echo Build folder created successfully) else (exit /b 1)'
            }
        }
    }
}
