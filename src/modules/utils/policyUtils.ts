const permissionField = "odrl:permission";
const prohibitionField = "odrl:prohibition";
const obligationField = "odrl:obligation";

const monetizationTypeConstraintKey = "monetization.type";
const monetizationPriceConstraintKey = "monetization.price";

export default class PolicyUtils {
  public static isEmptyPolicy(policyOdrl: any): boolean {
    const permission = policyOdrl[permissionField];
    const prohibition = policyOdrl[prohibitionField];
    const obligation = policyOdrl[obligationField];

    return (
      Array.isArray(permission) && permission.length === 0
      && Array.isArray(prohibition) && prohibition.length === 0
      && Array.isArray(obligation) && obligation.length === 0
    );
  }

  public static recognizeMonetizationType(policyOdrl: any | undefined): string | null {
    if (!policyOdrl)
      return null;

    const obligation = policyOdrl[obligationField];
    const constraints = obligation["odrl:constraint"];

    if (!Array.isArray(constraints))
      return null;

    for (const constraint of constraints) {
      const monetizationType = this.getConstraintValue(constraint, monetizationTypeConstraintKey)
      if (monetizationType && monetizationType!=="")
        return monetizationType;
    }

    return null;
  }

  public static recognizeMonetizationPrice(policyOdrl: any | undefined): string | null {
    if (!policyOdrl)
      return null;
    
    const obligation = policyOdrl[obligationField];
    const constraints = obligation["odrl:constraint"];

    if (!Array.isArray(constraints))
      return null;

    for (const constraint of constraints) {
      const priceString = this.getConstraintValue(constraint, monetizationPriceConstraintKey)
      if (priceString)
        return priceString;
    }

    return null;
  }

  private static getConstraintValue(constraint: any, constraintKey: string): string | undefined {
    const leftOperand = constraint["odrl:leftOperand"];
    if (leftOperand === constraintKey || leftOperand?.["@id"] === constraintKey)
      return constraint["odrl:rightOperand"]; // value
  }
}
