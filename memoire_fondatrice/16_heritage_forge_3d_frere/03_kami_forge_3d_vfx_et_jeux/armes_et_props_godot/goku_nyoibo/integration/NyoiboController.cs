using UnityEngine;

/// <summary>
/// Runtime controller for Goku's Nyoibo (Power Pole) in Unity.
/// Drives non-uniform magical extension via Tip_Top / Tip_Bottom bones,
/// preserves diameter & cap proportions, updates dynamic capsule collider, and toggles VFX.
/// </summary>
public class NyoiboController : MonoBehaviour
{
    [Header("Rig Bones")]
    public Transform rootGrip;
    public Transform tipTop;
    public Transform tipBottom;

    [Header("Extension Settings")]
    public float baseLength = 1.45f;
    public float poleRadius = 0.016f;
    public float maxExtension = 15.0f;
    public float extendSpeed = 25.0f;
    public float retractSpeed = 35.0f;

    [Header("Runtime State")]
    [Range(0f, 15f)] public float targetTopExtension = 0f;
    [Range(0f, 15f)] public float targetBottomExtension = 0f;

    [Header("Collisions & VFX")]
    public CapsuleCollider dynamicHitbox;
    public GameObject trailRedVFX;
    public GameObject trailWhiteVFX;
    public GameObject shockwaveVFX;

    private float currentTopExt = 0f;
    private float currentBotExt = 0f;

    void Update()
    {
        float speedTop = (targetTopExtension > currentTopExt) ? extendSpeed : retractSpeed;
        float speedBot = (targetBottomExtension > currentBotExt) ? extendSpeed : retractSpeed;

        currentTopExt = Mathf.MoveTowards(currentTopExt, targetTopExtension, speedTop * Time.deltaTime);
        currentBotExt = Mathf.MoveTowards(currentBotExt, targetBottomExtension, speedBot * Time.deltaTime);

        if (tipTop != null)
            tipTop.localPosition = new Vector3(0f, currentTopExt, 0f);

        if (tipBottom != null)
            tipBottom.localPosition = new Vector3(0f, currentBotExt, 0f);

        UpdateDynamicHitbox();
    }

    public void ExtendInstant(float topExt, float botExt = 0f)
    {
        targetTopExtension = Mathf.Clamp(topExt, 0f, maxExtension);
        targetBottomExtension = Mathf.Clamp(botExt, 0f, maxExtension);
        currentTopExt = targetTopExtension;
        currentBotExt = targetBottomExtension;
    }

    public void RetractAll()
    {
        targetTopExtension = 0f;
        targetBottomExtension = 0f;
    }

    public void SetVFXActive(bool active)
    {
        if (trailRedVFX != null) trailRedVFX.SetActive(active);
        if (trailWhiteVFX != null) trailWhiteVFX.SetActive(active);
        if (shockwaveVFX != null) shockwaveVFX.SetActive(active);
    }

    private void UpdateDynamicHitbox()
    {
        if (dynamicHitbox == null) return;
        float totalLen = baseLength + currentTopExt + currentBotExt;
        dynamicHitbox.height = totalLen;
        dynamicHitbox.radius = poleRadius;
        dynamicHitbox.center = new Vector3(0f, (currentTopExt - currentBotExt) * 0.5f, 0f);
    }
}
