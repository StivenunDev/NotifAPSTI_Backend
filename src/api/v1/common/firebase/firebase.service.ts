import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';
import * as path from 'path';

@Injectable()
export class FirebaseService implements OnModuleInit {
    private readonly logger = new Logger(FirebaseService.name);

    onModuleInit() {
        if (admin.apps.length === 0) {
            // Leemos la ruta desde el .env o usamos el defecto
            const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS || './firebase-adminsdk.json';
            
            try {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                const serviceAccount = require(path.resolve(credentialsPath));

                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    // Si usas Storage, aquí iría: storageBucket: 'tu-bucket.appspot.com'
                });
                this.logger.log('Firebase Admin inicializado correctamente');
            } catch (error) {
                this.logger.error('Error inicializando Firebase:', error);
            }
        }
    }

    // Método útil para obtener la instancia de mensajería
    getMessaging() {
        return admin.messaging();
    }

}