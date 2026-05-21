import { Injectable, BadRequestException } from '@nestjs/common';
import { PDFParse } from 'pdf-parse';
import * as mammoth from 'mammoth';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ResumeService {
  async parseResume(filePath: string): Promise<{
    name: string;
    skills: string[];
    experience: string;
    rawText: string;
  }> {
    const ext = path.extname(filePath).toLowerCase();
    let rawText: string;

    if (ext === '.pdf') {
      rawText = await this.parsePdf(filePath);
    } else if (ext === '.docx') {
      rawText = await this.parseDocx(filePath);
    } else {
      throw new BadRequestException('Only PDF and DOCX files are supported');
    }

    return this.extractInfo(rawText);
  }

  private async parsePdf(filePath: string): Promise<string> {
    const buffer = fs.readFileSync(filePath);
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      const result = await parser.getText();
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  private async parseDocx(filePath: string): Promise<string> {
    const buffer = fs.readFileSync(filePath);
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  private extractInfo(text: string) {
    // Extract name (first line or first capitalized words)
    const lines = text.split('\n').filter((l) => l.trim());
    const name = lines[0]?.trim() || 'Unknown';

    // Extract skills using common patterns
    const commonSkills = [
      'javascript',
      'typescript',
      'python',
      'java',
      'react',
      'angular',
      'vue',
      'node',
      'nestjs',
      'express',
      'postgresql',
      'mongodb',
      'mysql',
      'redis',
      'docker',
      'kubernetes',
      'aws',
      'azure',
      'gcp',
      'git',
      'html',
      'css',
      'tailwind',
      'graphql',
      'rest',
      'api',
      'sql',
      'nosql',
      'c#',
      '.net',
      'ruby',
      'rails',
      'php',
      'laravel',
      'swift',
      'kotlin',
      'flutter',
      'dart',
      'rust',
      'go',
      'golang',
      'terraform',
      'ci/cd',
      'jenkins',
      'linux',
      'agile',
      'scrum',
    ];

    const lowerText = text.toLowerCase();
    const skills = commonSkills.filter((skill) => lowerText.includes(skill));

    // Extract experience section
    const expMatch = text.match(
      /(?:experience|work history|employment)([\s\S]*?)(?:education|skills|projects|certifications|$)/i,
    );
    const experience = expMatch ? expMatch[1].trim().substring(0, 2000) : '';

    return { name, skills, experience, rawText: text.substring(0, 5000) };
  }
}
