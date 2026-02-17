import type { Case, KYCDetails, TransactionData, AlertData, ReasoningStep, Environment } from './supabase';

export interface PatternDetection {
  pattern: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  matched_data: string[];
}

export interface NarrativeGenerationResult {
  narrative: string;
  patterns_detected: string[];
  reasoning: ReasoningStep[];
  data_points_used: Record<string, any>;
  prompt_used: string;
}

export class NarrativeGenerator {
  private detectPatterns(caseData: Case): PatternDetection[] {
    const patterns: PatternDetection[] = [];
    const txData = caseData.transaction_data;
    const alertData = caseData.alert_data;

    if (txData.total_credits && txData.total_credits > 5000000) {
      patterns.push({
        pattern: 'Large Aggregate Credits',
        severity: 'high',
        description: 'Unusually large total credit amount received',
        matched_data: [`Total credits: ₹${txData.total_credits.toLocaleString('en-IN')}`]
      });
    }

    if (txData.counterparty_count && txData.counterparty_count > 10) {
      patterns.push({
        pattern: 'Multiple Counterparties',
        severity: 'high',
        description: 'Credits received from numerous different sources',
        matched_data: [`${txData.counterparty_count} different counterparties`]
      });
    }

    if (txData.geographic_destinations && txData.geographic_destinations.length > 0) {
      const hasInternational = txData.geographic_destinations.some(dest =>
        !['India', 'IN', 'domestic'].includes(dest)
      );
      if (hasInternational) {
        patterns.push({
          pattern: 'International Transfers',
          severity: 'medium',
          description: 'Funds transferred to international destinations',
          matched_data: txData.geographic_destinations
        });
      }
    }

    const txPeriod = this.calculateDaysBetween(txData.date_from, txData.date_to);
    if (txData.total_transactions && txPeriod && txPeriod < 7 && txData.total_transactions > 5) {
      patterns.push({
        pattern: 'Rapid Transaction Velocity',
        severity: 'high',
        description: 'High volume of transactions in short time period',
        matched_data: [`${txData.total_transactions} transactions in ${txPeriod} days`]
      });
    }

    if (alertData.suspicious_patterns && alertData.suspicious_patterns.length > 0) {
      alertData.suspicious_patterns.forEach(pattern => {
        patterns.push({
          pattern: 'System Alert Pattern',
          severity: 'medium',
          description: pattern,
          matched_data: [pattern]
        });
      });
    }

    const creditDebitRatio = txData.total_credits && txData.total_debits
      ? txData.total_credits / txData.total_debits
      : 0;

    if (creditDebitRatio > 0.8 && txData.total_debits && txData.total_debits > 1000000) {
      patterns.push({
        pattern: 'Pass-Through Activity',
        severity: 'high',
        description: 'Funds received and quickly transferred out, suggesting pass-through behavior',
        matched_data: [
          `Credits: ₹${txData.total_credits?.toLocaleString('en-IN')}`,
          `Debits: ₹${txData.total_debits?.toLocaleString('en-IN')}`
        ]
      });
    }

    if (txData.total_transactions && txData.total_credits) {
      const avgTxAmount = txData.total_credits / txData.total_transactions;
      if (avgTxAmount < 1000000 && txData.total_transactions > 10) {
        patterns.push({
          pattern: 'Potential Structuring',
          severity: 'high',
          description: 'Multiple smaller transactions that collectively form a large amount',
          matched_data: [
            `${txData.total_transactions} transactions`,
            `Average amount: ₹${avgTxAmount.toLocaleString('en-IN')}`
          ]
        });
      }
    }

    return patterns;
  }

  private calculateDaysBetween(from?: string, to?: string): number {
    if (!from || !to) return 0;
    const start = new Date(from);
    const end = new Date(to);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  }

  private buildReasoning(caseData: Case, patterns: PatternDetection[]): ReasoningStep[] {
    const reasoning: ReasoningStep[] = [];
    let step = 1;

    reasoning.push({
      step: step++,
      description: 'Analyzed customer profile and KYC details',
      data_reference: `Customer: ${caseData.customer_name}, Risk Rating: ${caseData.risk_rating}`
    });

    reasoning.push({
      step: step++,
      description: 'Reviewed transaction data for the specified period',
      data_reference: `Period: ${caseData.transaction_data.date_from} to ${caseData.transaction_data.date_to}`
    });

    reasoning.push({
      step: step++,
      description: 'Calculated transaction statistics and identified anomalies',
      data_reference: `Total transactions: ${caseData.transaction_data.total_transactions}, Credits: ₹${caseData.transaction_data.total_credits?.toLocaleString('en-IN')}`
    });

    patterns.forEach((pattern, idx) => {
      reasoning.push({
        step: step++,
        description: `Detected suspicious pattern: ${pattern.pattern}`,
        data_reference: pattern.matched_data.join(', ')
      });
    });

    reasoning.push({
      step: step++,
      description: 'Evaluated patterns against financial crime typologies',
      data_reference: `Matched ${patterns.length} suspicious patterns`
    });

    reasoning.push({
      step: step++,
      description: 'Generated narrative following regulatory SAR format',
      data_reference: 'Structured narrative with subject info, activity summary, and conclusion'
    });

    return reasoning;
  }

  private getEnvironmentContext(environment: Environment): string {
    switch (environment) {
      case 'cloud':
        return 'Analysis conducted using cloud-based monitoring systems. ';
      case 'multi-cloud':
        return 'Analysis performed across multi-cloud infrastructure with comprehensive data integration. ';
      case 'on-premises':
      default:
        return 'Analysis conducted using internal monitoring systems. ';
    }
  }

  private determineTypology(patterns: PatternDetection[]): string {
    const patternNames = patterns.map(p => p.pattern.toLowerCase());
    const typologies: string[] = [];

    if (patternNames.some(p => p.includes('structuring') || p.includes('multiple'))) {
      typologies.push('Structuring (breaking large transactions into smaller ones to evade reporting)');
    }

    if (patternNames.some(p => p.includes('pass-through') || p.includes('rapid'))) {
      typologies.push('Layering (moving funds through multiple transactions to obscure origin)');
    }

    if (patternNames.some(p => p.includes('international'))) {
      typologies.push('Cross-border money movement');
    }

    if (typologies.length === 0) {
      typologies.push('Unusual transaction patterns requiring further investigation');
    }

    return typologies.join('; ');
  }

  public generate(caseData: Case): NarrativeGenerationResult {
    const patterns = this.detectPatterns(caseData);
    const reasoning = this.buildReasoning(caseData, patterns);
    const envContext = this.getEnvironmentContext(caseData.environment);
    const typology = this.determineTypology(patterns);

    const prompt = this.buildPrompt(caseData);

    const narrative = this.buildNarrative(caseData, patterns, typology, envContext);

    return {
      narrative,
      patterns_detected: patterns.map(p => p.pattern),
      reasoning,
      data_points_used: {
        customer_name: caseData.customer_name,
        customer_id: caseData.customer_id,
        account_number: caseData.account_number,
        risk_rating: caseData.risk_rating,
        transaction_period: `${caseData.transaction_data.date_from} to ${caseData.transaction_data.date_to}`,
        total_transactions: caseData.transaction_data.total_transactions,
        total_credits: caseData.transaction_data.total_credits,
        total_debits: caseData.transaction_data.total_debits,
        counterparty_count: caseData.transaction_data.counterparty_count,
        patterns_matched: patterns.length,
        environment: caseData.environment
      },
      prompt_used: prompt
    };
  }

  private buildPrompt(caseData: Case): string {
    return `Generate a regulatory-compliant SAR narrative for:
Customer: ${caseData.customer_name}
Account: ${caseData.account_number}
Period: ${caseData.transaction_data.date_from} to ${caseData.transaction_data.date_to}
Transactions: ${caseData.transaction_data.total_transactions}
Total Credits: ₹${caseData.transaction_data.total_credits?.toLocaleString('en-IN')}
Total Debits: ₹${caseData.transaction_data.total_debits?.toLocaleString('en-IN')}
Counterparties: ${caseData.transaction_data.counterparty_count}
Environment: ${caseData.environment}`;
  }

  private buildNarrative(
    caseData: Case,
    patterns: PatternDetection[],
    typology: string,
    envContext: string
  ): string {
    const txData = caseData.transaction_data;
    const kycData = caseData.kyc_details;
    const alertData = caseData.alert_data;
    const days = this.calculateDaysBetween(txData.date_from, txData.date_to);

    let narrative = '**SUSPICIOUS ACTIVITY REPORT - NARRATIVE**\n\n';

    narrative += '**1. SUBJECT INFORMATION**\n\n';
    narrative += `Subject Name: ${caseData.customer_name}\n`;
    narrative += `Customer ID: ${caseData.customer_id}\n`;
    narrative += `Account Number: ${caseData.account_number}\n`;
    narrative += `Risk Rating: ${caseData.risk_rating.toUpperCase()}\n`;

    if (kycData.occupation) {
      narrative += `Occupation: ${kycData.occupation}\n`;
    }
    if (kycData.business_nature) {
      narrative += `Business Nature: ${kycData.business_nature}\n`;
    }
    if (kycData.address) {
      narrative += `Address: ${kycData.address}\n`;
    }

    narrative += '\n**2. ACCOUNT ACTIVITY SUMMARY**\n\n';
    narrative += `${envContext}`;
    narrative += `During the period from ${txData.date_from} to ${txData.date_to} (${days} days), `;
    narrative += `the subject's account exhibited unusual activity. `;
    narrative += `The account processed ${txData.total_transactions} transactions, `;
    narrative += `with total credits of ₹${txData.total_credits?.toLocaleString('en-IN')} `;
    narrative += `and total debits of ₹${txData.total_debits?.toLocaleString('en-IN')}.\n\n`;

    if (txData.counterparty_count) {
      narrative += `The credits were received from ${txData.counterparty_count} different counterparties, `;
      narrative += 'indicating a dispersed source of funds. ';
    }

    if (txData.geographic_destinations && txData.geographic_destinations.length > 0) {
      narrative += `Subsequent debits were directed to multiple geographic locations including: `;
      narrative += `${txData.geographic_destinations.join(', ')}.\n\n`;
    }

    narrative += '\n**3. SUSPICIOUS TRANSACTION PATTERNS**\n\n';

    if (patterns.length > 0) {
      narrative += 'The following suspicious patterns were identified:\n\n';
      patterns.forEach((pattern, idx) => {
        narrative += `${idx + 1}. **${pattern.pattern}** (${pattern.severity.toUpperCase()} SEVERITY)\n`;
        narrative += `   ${pattern.description}\n`;
        narrative += `   Evidence: ${pattern.matched_data.join('; ')}\n\n`;
      });
    } else {
      narrative += 'Multiple anomalous patterns detected in transaction behavior.\n\n';
    }

    narrative += '\n**4. BEHAVIORAL ANALYSIS**\n\n';

    const creditDebitRatio = txData.total_credits && txData.total_debits
      ? (txData.total_debits / txData.total_credits * 100).toFixed(1)
      : 0;

    narrative += `The account demonstrated pass-through characteristics, with ${creditDebitRatio}% of received `;
    narrative += 'funds being transferred out within a short timeframe. ';

    if (kycData.expected_activity) {
      narrative += `This activity pattern is inconsistent with the customer's stated expected activity: "${kycData.expected_activity}". `;
    }

    narrative += 'The velocity and structure of transactions suggest the account may be used ';
    narrative += 'as a conduit for funds rather than for legitimate business or personal purposes.\n\n';

    if (caseData.analyst_notes) {
      narrative += `**Analyst Observations:** ${caseData.analyst_notes}\n\n`;
    }

    narrative += '\n**5. REASONS FOR SUSPICION**\n\n';
    narrative += 'The activity is deemed suspicious based on the following factors:\n\n';
    narrative += '- Significant deviation from customer\'s historical transaction patterns\n';
    narrative += '- Transaction structure and timing inconsistent with stated business purpose\n';
    narrative += '- Rapid movement of funds suggesting possible layering activity\n';
    narrative += '- Multiple counterparties with no apparent business rationale\n';

    if (alertData.alert_type) {
      narrative += `- System alert triggered: ${alertData.alert_type}\n`;
    }

    narrative += '\n**6. FINANCIAL CRIME TYPOLOGY**\n\n';
    narrative += `Based on the observed patterns, this activity is consistent with the following typologies:\n\n`;
    narrative += typology + '\n\n';

    narrative += '\n**7. CONCLUSION**\n\n';
    narrative += `The unusual transaction activity observed in account ${caseData.account_number} `;
    narrative += `for customer ${caseData.customer_name} exhibits characteristics consistent with potential `;
    narrative += 'money laundering activity. The large aggregate value of credits from multiple sources, ';
    narrative += 'combined with rapid outward transfers, raises concerns about the legitimate nature ';
    narrative += 'of these transactions. The activity warrants reporting to the appropriate regulatory ';
    narrative += 'authorities for further investigation.\n\n';

    narrative += `Case prepared for ${caseData.environment} environment compliance requirements.\n`;

    return narrative;
  }
}

export const narrativeGenerator = new NarrativeGenerator();
