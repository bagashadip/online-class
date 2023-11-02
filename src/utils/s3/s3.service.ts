import { S3 } from 'aws-sdk';
import { Logger, Injectable } from '@nestjs/common';

@Injectable()
export class FileUploadService {
  async upload(file, type: string) {
    const { originalname } = file;
    const bucketS3 = type === 'public' ? process.env.AWS_S3_BUCKET_PUBLIC : process.env.AWS_S3_BUCKET;
    return await this.uploadS3(file.buffer, bucketS3, originalname, type);
  }

  async uploadS3(file, bucket, name, type) {
    const s3 = this.getS3(type);
    const params = {
      Bucket: bucket,
      Key: String(name),
      Body: file,
    };
    return new Promise((resolve, reject) => {
      s3.upload(params, (err, data) => {
        if (err) {
          Logger.error(err);
          reject(err.message);
        }
        console.log(data);
        resolve(data);
      });
    });
  }

  getS3(type) {
    return new S3({
      accessKeyId: type === 'public' ? process.env.AWS_S3_ACCESS_KEY_PUBLIC : process.env.AWS_S3_ACCESS_KEY,
      secretAccessKey: type === 'public' ? process.env.AWS_S3_KEY_SECRET_PUBLIC : process.env.AWS_S3_KEY_SECRET,
      region: type === 'public' ? process.env.AWS_S3_REGION_PUBLIC : process.env.AWS_S3_REGION,
    });
  }
}
