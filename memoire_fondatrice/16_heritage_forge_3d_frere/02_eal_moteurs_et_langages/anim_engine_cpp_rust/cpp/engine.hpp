#pragma once
#define _USE_MATH_DEFINES
#include <iostream>
#include <cmath>
#include <vector>
#include <string>
#include <map>
#include <memory>
#include <algorithm>
#include <chrono>
#include <cassert>
#include <iomanip>
#include <sstream>

namespace RobloxAnimEngine {

constexpr double PI = 3.14159265358979323846;
constexpr double DEG2RAD = PI / 180.0;
constexpr double RAD2DEG = 180.0 / PI;
constexpr double EPSILON = 1e-7;

// ============================================================================
// 1. HIGH-PRECISION 3D & 4D VECTOR MATHEMATICS
// ============================================================================

struct Vec3 {
    double x, y, z;

    constexpr Vec3() : x(0.0), y(0.0), z(0.0) {}
    constexpr Vec3(double x_, double y_, double z_) : x(x_), y(y_), z(z_) {}

    inline Vec3 operator+(const Vec3& o) const { return Vec3(x + o.x, y + o.y, z + o.z); }
    inline Vec3 operator-(const Vec3& o) const { return Vec3(x - o.x, y - o.y, z - o.z); }
    inline Vec3 operator*(double s) const { return Vec3(x * s, y * s, z * s); }
    inline Vec3 operator/(double s) const { return Vec3(x / s, y / s, z / s); }
    inline Vec3 operator-() const { return Vec3(-x, -y, -z); }

    inline Vec3& operator+=(const Vec3& o) { x += o.x; y += o.y; z += o.z; return *this; }
    inline Vec3& operator-=(const Vec3& o) { x -= o.x; y -= o.y; z -= o.z; return *this; }
    inline Vec3& operator*=(double s) { x *= s; y *= s; z *= s; return *this; }
    inline Vec3& operator/=(double s) { x /= s; y /= s; z /= s; return *this; }

    inline double dot(const Vec3& o) const { return x * o.x + y * o.y + z * o.z; }
    inline Vec3 cross(const Vec3& o) const {
        return Vec3(y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x);
    }

    inline double length_squared() const { return x * x + y * y + z * z; }
    inline double length() const { return std::sqrt(length_squared()); }

    inline Vec3 normalized() const {
        double len = length();
        if (len < EPSILON) return Vec3(0, 0, 0);
        return *this / len;
    }

    inline void normalize() {
        double len = length();
        if (len >= EPSILON) {
            x /= len; y /= len; z /= len;
        }
    }

    static inline Vec3 lerp(const Vec3& a, const Vec3& b, double t) {
        return a + (b - a) * t;
    }

    static inline double distance(const Vec3& a, const Vec3& b) {
        return (a - b).length();
    }

    static inline double angle(const Vec3& a, const Vec3& b) {
        double d = a.normalized().dot(b.normalized());
        d = std::clamp(d, -1.0, 1.0);
        return std::acos(d);
    }

    inline std::string to_string() const {
        std::ostringstream ss;
        ss << std::fixed << std::setprecision(4) << "(" << x << ", " << y << ", " << z << ")";
        return ss.str();
    }
};

inline Vec3 operator*(double s, const Vec3& v) { return v * s; }

struct Vec4 {
    double x, y, z, w;
    constexpr Vec4() : x(0), y(0), z(0), w(0) {}
    constexpr Vec4(double x_, double y_, double z_, double w_) : x(x_), y(y_), z(z_), w(w_) {}
};

// ============================================================================
// 2. 4x4 MATRIX SYSTEM FOR TRANSFORMS & RIGGING
// ============================================================================

struct Mat4 {
    double m[16];

    Mat4() { identity(); }

    void identity() {
        for (int i = 0; i < 16; ++i) m[i] = (i % 5 == 0) ? 1.0 : 0.0;
    }

    static Mat4 translation(const Vec3& v) {
        Mat4 res;
        res.m[12] = v.x;
        res.m[13] = v.y;
        res.m[14] = v.z;
        return res;
    }

    static Mat4 scaling(const Vec3& s) {
        Mat4 res;
        res.m[0] = s.x;
        res.m[5] = s.y;
        res.m[10] = s.z;
        return res;
    }

    Mat4 operator*(const Mat4& o) const {
        Mat4 res;
        for (int row = 0; row < 4; ++row) {
            for (int col = 0; col < 4; ++col) {
                double sum = 0.0;
                for (int k = 0; k < 4; ++k) {
                    sum += m[k * 4 + row] * o.m[col * 4 + k];
                }
                res.m[col * 4 + row] = sum;
            }
        }
        return res;
    }

    Vec3 transform_point(const Vec3& p) const {
        double x = m[0] * p.x + m[4] * p.y + m[8] * p.z + m[12];
        double y = m[1] * p.x + m[5] * p.y + m[9] * p.z + m[13];
        double z = m[2] * p.x + m[6] * p.y + m[10] * p.z + m[14];
        double w = m[3] * p.x + m[7] * p.y + m[11] * p.z + m[15];
        if (std::abs(w) > EPSILON && std::abs(w - 1.0) > EPSILON) {
            return Vec3(x / w, y / w, z / w);
        }
        return Vec3(x, y, z);
    }

    Vec3 transform_vector(const Vec3& v) const {
        double x = m[0] * v.x + m[4] * v.y + m[8] * v.z;
        double y = m[1] * v.x + m[5] * v.y + m[9] * v.z;
        double z = m[2] * v.x + m[6] * v.y + m[10] * v.z;
        return Vec3(x, y, z);
    }
};

// ============================================================================
// 3. ADVANCED QUATERNION CALCULUS (SLERP, SQUAD, DUAL QUATERNION)
// ============================================================================

struct Quat {
    double w, x, y, z;

    constexpr Quat() : w(1.0), x(0.0), y(0.0), z(0.0) {}
    constexpr Quat(double w_, double x_, double y_, double z_) : w(w_), x(x_), y(y_), z(z_) {}

    inline Quat operator+(const Quat& o) const { return Quat(w + o.w, x + o.x, y + o.y, z + o.z); }
    inline Quat operator-(const Quat& o) const { return Quat(w - o.w, x - o.x, y - o.y, z - o.z); }
    inline Quat operator*(double s) const { return Quat(w * s, x * s, y * s, z * s); }
    inline Quat operator/(double s) const { return Quat(w / s, x / s, y / s, z / s); }
    inline Quat operator-() const { return Quat(-w, -x, -y, -z); }

    inline Quat operator*(const Quat& o) const {
        return Quat(
            w * o.w - x * o.x - y * o.y - z * o.z,
            w * o.x + x * o.w + y * o.z - z * o.y,
            w * o.y - x * o.z + y * o.w + z * o.x,
            w * o.z + x * o.y - y * o.x + z * o.w
        );
    }

    inline double dot(const Quat& o) const {
        return w * o.w + x * o.x + y * o.y + z * o.z;
    }

    inline double length_squared() const { return w * w + x * x + y * y + z * z; }
    inline double length() const { return std::sqrt(length_squared()); }

    inline Quat normalized() const {
        double len = length();
        if (len < EPSILON) return Quat(1, 0, 0, 0);
        return *this / len;
    }

    inline Quat conjugate() const { return Quat(w, -x, -y, -z); }
    inline Quat inverse() const {
        double ls = length_squared();
        if (ls < EPSILON) return Quat(1, 0, 0, 0);
        return conjugate() / ls;
    }

    Vec3 rotate(const Vec3& v) const {
        Quat vq(0, v.x, v.y, v.z);
        Quat res = (*this) * vq * conjugate();
        return Vec3(res.x, res.y, res.z);
    }

    Mat4 to_matrix() const {
        Mat4 res;
        double xx = x * x, yy = y * y, zz = z * z;
        double xy = x * y, xz = x * z, yz = y * z;
        double wx = w * x, wy = w * y, wz = w * z;

        res.m[0] = 1.0 - 2.0 * (yy + zz);
        res.m[1] = 2.0 * (xy + wz);
        res.m[2] = 2.0 * (xz - wy);
        res.m[3] = 0.0;

        res.m[4] = 2.0 * (xy - wz);
        res.m[5] = 1.0 - 2.0 * (xx + zz);
        res.m[6] = 2.0 * (yz + wx);
        res.m[7] = 0.0;

        res.m[8] = 2.0 * (xz + wy);
        res.m[9] = 2.0 * (yz - wx);
        res.m[10] = 1.0 - 2.0 * (xx + yy);
        res.m[11] = 0.0;

        res.m[12] = 0.0; res.m[13] = 0.0; res.m[14] = 0.0; res.m[15] = 1.0;
        return res;
    }

    static Quat from_euler_deg(double pitch_x, double yaw_y, double roll_z) {
        double px = pitch_x * DEG2RAD * 0.5;
        double py = yaw_y * DEG2RAD * 0.5;
        double pz = roll_z * DEG2RAD * 0.5;

        double cx = std::cos(px), sx = std::sin(px);
        double cy = std::cos(py), sy = std::sin(py);
        double cz = std::cos(pz), sz = std::sin(pz);

        Quat q;
        q.w = cx * cy * cz + sx * sy * sz;
        q.x = sx * cy * cz - cx * sy * sz;
        q.y = cx * sy * cz + sx * cy * sz;
        q.z = cx * cy * sz - sx * sy * cz;
        return q.normalized();
    }

    Vec3 to_euler_deg() const {
        Vec3 euler;
        double sinr_cosp = 2.0 * (w * x + y * z);
        double cosr_cosp = 1.0 - 2.0 * (x * x + y * y);
        euler.x = std::atan2(sinr_cosp, cosr_cosp) * RAD2DEG;

        double sinp = 2.0 * (w * y - z * x);
        if (std::abs(sinp) >= 1.0)
            euler.y = std::copysign(PI / 2.0, sinp) * RAD2DEG;
        else
            euler.y = std::asin(sinp) * RAD2DEG;

        double siny_cosp = 2.0 * (w * z + x * y);
        double cosy_cosp = 1.0 - 2.0 * (y * y + z * z);
        euler.z = std::atan2(siny_cosp, cosy_cosp) * RAD2DEG;

        return euler;
    }

    static Quat from_axis_angle(const Vec3& axis, double angle_rad) {
        Vec3 norm_axis = axis.normalized();
        double half_angle = angle_rad * 0.5;
        double s = std::sin(half_angle);
        return Quat(std::cos(half_angle), norm_axis.x * s, norm_axis.y * s, norm_axis.z * s);
    }

    static Quat slerp(const Quat& q1, const Quat& q2, double t) {
        double cos_theta = q1.dot(q2);
        Quat end = q2;
        if (cos_theta < 0.0) {
            cos_theta = -cos_theta;
            end = -q2;
        }

        if (cos_theta > 0.9995) {
            Quat res = q1 + (end - q1) * t;
            return res.normalized();
        }

        double theta = std::acos(cos_theta);
        double sin_theta = std::sin(theta);
        double s0 = std::cos(theta * t) - cos_theta * std::sin(theta * t) / sin_theta;
        double s1 = std::sin(theta * t) / sin_theta;

        return (q1 * s0 + end * s1).normalized();
    }

    // Natural Logarithm of unit quaternion (tangent space map)
    Quat log() const {
        double len = std::sqrt(x * x + y * y + z * z);
        if (len < EPSILON) {
            return Quat(0.0, x, y, z);
        }
        double theta = std::atan2(len, w);
        double scale = theta / len;
        return Quat(0.0, x * scale, y * scale, z * scale);
    }

    // Exponential map from Lie algebra (tangent space) back to quaternion group
    Quat exp() const {
        double theta = std::sqrt(x * x + y * y + z * z);
        if (theta < EPSILON) {
            return Quat(std::cos(theta), x, y, z);
        }
        double scale = std::sin(theta) / theta;
        return Quat(std::cos(theta), x * scale, y * scale, z * scale);
    }

    // Spherical Cubic Spline (SQUAD) for silky-smooth rotation continuity
    static Quat squad(const Quat& p, const Quat& a, const Quat& b, const Quat& q, double t) {
        Quat slerp_pq = slerp(p, q, t);
        Quat slerp_ab = slerp(a, b, t);
        return slerp(slerp_pq, slerp_ab, 2.0 * t * (1.0 - t));
    }

    // Inner Quad point calculation for C2-continuous rotation paths
    static Quat intermediate_point(const Quat& q_prev, const Quat& q_curr, const Quat& q_next) {
        Quat q_inv = q_curr.inverse();
        Quat log1 = (q_inv * q_prev).log();
        Quat log2 = (q_inv * q_next).log();
        Quat sum = (log1 + log2) * -0.25;
        return (q_curr * sum.exp()).normalized();
    }
};

// ============================================================================
// 4. DUAL QUATERNION (RIGID BODY TRANSFORMATION & DUAL-QUATERNION SKINNING)
// ============================================================================

struct DualQuat {
    Quat real;
    Quat dual;

    DualQuat() : real(1, 0, 0, 0), dual(0, 0, 0, 0) {}
    DualQuat(const Quat& r, const Quat& d) : real(r), dual(d) {}

    static DualQuat from_rotation_translation(const Quat& rot, const Vec3& trans) {
        Quat r = rot.normalized();
        Quat t(0, trans.x, trans.y, trans.z);
        Quat d = (t * r) * 0.5;
        return DualQuat(r, d);
    }

    Vec3 get_translation() const {
        Quat t = (dual * 2.0) * real.conjugate();
        return Vec3(t.x, t.y, t.z);
    }

    Quat get_rotation() const {
        return real;
    }

    static DualQuat dls(const DualQuat& dq1, const DualQuat& dq2, double t) {
        // Dual quaternion linear blending
        double dot = dq1.real.dot(dq2.real);
        double blend = (dot < 0.0) ? -t : t;
        Quat r = dq1.real * (1.0 - t) + dq2.real * blend;
        Quat d = dq1.dual * (1.0 - t) + dq2.dual * blend;
        double mag = r.length();
        return DualQuat(r / mag, d / mag);
    }
};

} // namespace RobloxAnimEngine
