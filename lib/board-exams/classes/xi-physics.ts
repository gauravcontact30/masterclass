import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/* Class 11 Physics (2026-12-07): NCERT for UP Board and CBSE, and ISC Class 11, which covers the same units. */
const F = facts("xi-physics", `
# Units and Measurements
How many base quantities does the SI system have? | Seven | Five; Six; Nine
Which of these is not an SI base unit? | Newton | Kelvin; Ampere; Candela | The newton is a derived unit, kg m s⁻².
What is the SI unit of luminous intensity? | Candela | Lumen; Lux; Watt
What is the SI unit of amount of substance? | Mole | Kilogram; Gram; Litre
What is the dimensional formula of force? | [M L T⁻²] | [M L T⁻¹]; [M L² T⁻²]; [M L⁻¹ T⁻²]
What is the dimensional formula of work (energy)? | [M L² T⁻²] | [M L T⁻²]; [M L² T⁻³]; [M L⁻¹ T⁻²]
What is the dimensional formula of power? | [M L² T⁻³] | [M L² T⁻²]; [M L T⁻³]; [M L² T⁻¹]
What is the dimensional formula of pressure? | [M L⁻¹ T⁻²] | [M L T⁻²]; [M L² T⁻²]; [M L⁻² T⁻²]
What is the dimensional formula of Planck's constant? | [M L² T⁻¹] | [M L² T⁻²]; [M L T⁻¹]; [M L² T⁻³]
How many significant figures are there in 0.00340? | 3 | 2; 5; 6
How many significant figures are there in 2.500? | 4 | 2; 3; 1
What is a light year a unit of? | Distance | Time; Speed; Light intensity
What is the principle of homogeneity of dimensions? | Every term of a correct physical equation has the same dimensions | Every equation is dimensionless; Units do not matter; Only numbers must match
Can dimensional analysis find dimensionless constants such as 2π? | No | Yes; Only for SI units; Only for small numbers
If length is measured with 2% error, what is the error in the area of a square? | 4% | 2%; 1%; 8%
# Motion in a Straight Line
What does the slope of a position–time graph give? | Velocity | Acceleration; Displacement; Force
What does the area under an acceleration–time graph give? | Change in velocity | Displacement; Distance; Jerk
A ball thrown up returns to the thrower. What is its net displacement? | Zero | Twice the height; The height; The distance travelled
What is the acceleration of a ball at the top of its flight? | g, downward | Zero; g, upward; 2g
What is relative velocity of A with respect to B? | v_A − v_B | v_A + v_B; v_B − v_A only; v_A × v_B
For a body starting from rest with uniform acceleration, distances in successive seconds are in the ratio | 1 : 3 : 5 : 7 … | 1 : 2 : 3 : 4; 1 : 4 : 9 : 16; 1 : 1 : 1 : 1
Can a body have zero velocity and non-zero acceleration? | Yes, at the top of a vertical throw | No, never; Only in circular motion; Only in space
# Motion in a Plane
Write the range of a projectile on level ground. | R = u² sin 2θ / g | R = u² sin θ / g; R = u² / 2g; R = 2u sin θ / g
Write the maximum height of a projectile. | H = u² sin²θ / 2g | H = u² sin 2θ / g; H = u² / g; H = 2u sin θ / g
Write the time of flight of a projectile. | T = 2u sin θ / g | T = u sin θ / g; T = u² sin 2θ / g; T = 2u cos θ / g
At what angle of projection is the range maximum? | 45° | 30°; 60°; 90°
Which pairs of angles give the same range? | Complementary angles, θ and 90° − θ | Supplementary angles; Equal angles only; θ and 2θ
What is the path of a projectile? | A parabola | A circle; A straight line; An ellipse
What is the horizontal acceleration of a projectile (no air resistance)? | Zero | g; g/2; Depends on angle
Write the centripetal acceleration in uniform circular motion. | a = v²/r = ω²r | a = vr; a = v/r²; a = ωr²
Which of these is a scalar: velocity, force, work or displacement? | Work | Velocity; Force; Displacement
What is the magnitude of the resultant of two vectors of 3 and 4 units at right angles? | 5 units | 7 units; 1 unit; 12 units
# Laws of Motion
What is the SI unit of impulse? | N s | N; N/s; kg m/s²
Why does a cricketer move his hands back while catching a ball? | To increase the time of impact and reduce the force | To increase the force; To catch it faster; To reduce the ball's mass
State the law of conservation of linear momentum. | If no external force acts, the total momentum of a system stays constant. | Momentum always increases; Force is conserved; Mass is conserved only
Which is greater: static or kinetic friction? | Limiting static friction | Kinetic friction; They are always equal; Rolling friction
Write the formula for limiting friction. | f = μN | f = N/μ; f = μ/N; f = μN²
What provides the centripetal force for a car taking a turn on a level road? | Friction between the tyres and the road | Gravity; The engine; Air resistance
Write the maximum safe speed on a level curve. | v = √(μrg) | v = μrg; v = √(rg/μ); v = rg
Why is a road banked on a curve? | So a component of the normal reaction provides centripetal force, reducing reliance on friction | To drain water only; To slow cars; To look better
What is the apparent weight of a person in a lift falling freely? | Zero | mg; 2mg; mg/2
What is the apparent weight in a lift accelerating upward with a? | m(g + a) | m(g − a); mg; ma
# Work, Energy and Power
State the work–energy theorem. | The work done by the net force equals the change in kinetic energy. | Work equals potential energy; Work equals power × force; Energy is always lost
When is the work done by a force zero? | When the force is perpendicular to the displacement | When the force is parallel; When the force is large; Never
Is the work done by friction usually positive or negative? | Negative | Positive; Zero; Infinite
What is conserved in an elastic collision? | Both momentum and kinetic energy | Only momentum; Only kinetic energy; Neither
What is conserved in an inelastic collision? | Momentum only | Kinetic energy only; Both; Neither
In a one-dimensional elastic collision of equal masses with one at rest, what happens? | They exchange velocities | Both stop; They stick together; Both move together
What is the coefficient of restitution for a perfectly elastic collision? | 1 | 0; 0.5; Infinity
Write the potential energy stored in a spring stretched by x. | ½kx² | kx; kx²; ½kx
Write the relation between kinetic energy and momentum. | KE = p²/2m | KE = p/2m; KE = 2mp; KE = p²m
# System of Particles and Rotational Motion
Write the torque on a body. | τ = r × F | τ = F/r; τ = r + F; τ = rF²
What is the rotational analogue of mass? | Moment of inertia | Torque; Angular momentum; Angular velocity
What is the rotational analogue of force? | Torque | Moment of inertia; Angular momentum; Power
State the law of conservation of angular momentum. | If no external torque acts, the angular momentum of a system stays constant. | Torque is always conserved; Moment of inertia is constant; Angular speed is constant
Why does a skater spin faster when she pulls in her arms? | Her moment of inertia falls, so her angular speed rises to keep angular momentum constant. | Her mass decreases; Gravity increases; Friction decreases
Write the moment of inertia of a ring about its axis. | MR² | ½MR²; ⅖MR²; ⅔MR²
Write the moment of inertia of a disc about its axis. | ½MR² | MR²; ⅖MR²; ¼MR²
Write the moment of inertia of a solid sphere about a diameter. | ⅖MR² | ⅔MR²; ½MR²; MR²
State the theorem of parallel axes. | I = I_cm + Md² | I = I_cm − Md²; I = Ix + Iy; I = Md²
State the theorem of perpendicular axes. | I_z = I_x + I_y, for a plane lamina | I_z = I_x − I_y; I = I_cm + Md²; I_z = I_x I_y
Write the kinetic energy of a rotating body. | ½Iω² | Iω; ½Iω; Iω²
# Gravitation
State Kepler's law of periods. | T² ∝ r³ | T ∝ r; T² ∝ r²; T ∝ r³
State Kepler's law of areas. | The line joining a planet to the Sun sweeps equal areas in equal times. | Planets move in circles; Planets move at constant speed; Orbits are squares
Write the escape speed from the Earth's surface. | v_e = √(2gR) ≈ 11.2 km/s | √(gR) ≈ 7.9 km/s; 2gR; 3 × 10⁸ m/s
Write the orbital speed of a satellite close to the Earth. | v₀ = √(gR) ≈ 7.9 km/s | √(2gR); 11.2 km/s; gR
What is the relation between escape and orbital speed near the surface? | v_e = √2 v₀ | v_e = v₀; v_e = 2v₀; v₀ = √2 v_e
What is the time period of a geostationary satellite? | 24 hours | 12 hours; 1 hour; 365 days
How does g change with height h (h ≪ R)? | g_h = g(1 − 2h/R) | g_h = g(1 + 2h/R); g_h = g(1 − h/R); g_h = g
How does g change with depth d? | g_d = g(1 − d/R) | g_d = g(1 + d/R); g_d = g(1 − 2d/R); g_d = g
What is the value of g at the centre of the Earth? | Zero | 9.8 m/s²; Infinite; 2g
# Mechanical Properties of Solids
State Hooke's law. | Within the elastic limit, stress is proportional to strain. | Stress equals strain; Strain is proportional to the square of stress; Force is constant
What is Young's modulus? | Longitudinal stress ÷ longitudinal strain | Volume stress ÷ volume strain; Shear stress ÷ shear strain; Force ÷ area
What is the SI unit of stress? | N/m² (pascal) | N; No unit; N m
What is the unit of strain? | It has no unit | N/m²; m; Pa
Which is more elastic: steel or rubber? | Steel | Rubber; Both equal; Neither
What is Poisson's ratio? | Lateral strain ÷ longitudinal strain | Stress ÷ strain; Longitudinal ÷ lateral strain; Bulk ÷ shear modulus
# Mechanical Properties of Fluids
State Pascal's law. | Pressure applied to an enclosed fluid is transmitted equally to every part of it. | Pressure is not transmitted; Fluids are compressible; Pressure depends only on depth
Write Bernoulli's equation. | P + ½ρv² + ρgh = constant | P + ρv + gh = constant; P = ρgh; Pv = constant
State the equation of continuity. | A₁v₁ = A₂v₂ | A₁/v₁ = A₂/v₂; A₁ + v₁ = A₂ + v₂; A v² = constant
What is the SI unit of viscosity? | Pa s (N s m⁻²) | Pa; N; m²/s
State Stokes' law. | F = 6πηrv | F = 6πηr²v; F = ηrv; F = 6πr/v
Why are raindrops spherical? | Surface tension minimises surface area | Gravity; Air pressure; Viscosity
What is Torricelli's law of efflux? | v = √(2gh) | v = gh; v = 2gh; v = √(gh)
What is the SI unit of surface tension? | N/m | N m; N/m²; J
# Thermal Properties of Matter
Write the relation between Celsius and Fahrenheit scales. | F = (9/5)C + 32 | F = (5/9)C + 32; F = C + 32; F = 9C/5
Write the linear expansion of a rod. | ΔL = αLΔT | ΔL = αL/ΔT; ΔL = βLΔT; ΔL = LΔT/α
What is the relation between β (area) and α (linear expansion)? | β = 2α | β = α; β = 3α; β = α/2
What is the relation between γ (volume) and α? | γ = 3α | γ = 2α; γ = α; γ = α/3
Write the heat needed to raise the temperature of mass m by ΔT. | Q = mcΔT | Q = mc/ΔT; Q = mL; Q = cΔT/m
Write the heat needed to change the state of mass m. | Q = mL | Q = mcΔT; Q = L/m; Q = mT
State Stefan–Boltzmann law. | E = σT⁴ | E = σT²; E = σT; E ∝ 1/T
State Wien's displacement law. | λ_max T = constant | λ_max/T = constant; λ_max = T; λ_max T² = constant
At what temperature are the Celsius and Fahrenheit readings equal? | −40° | 0°; 32°; 100°
Why does water at 4 °C have the maximum density? | Water contracts on heating from 0 °C to 4 °C (anomalous expansion) | Ice melts at 4 °C; Water boils at 4 °C; It is the freezing point
# Thermodynamics
State the zeroth law of thermodynamics. | If A and B are each in thermal equilibrium with C, then A and B are in thermal equilibrium with each other. | Energy is conserved; Entropy increases; Absolute zero cannot be reached
State the first law of thermodynamics. | ΔU = Q − W: heat supplied equals the rise in internal energy plus work done by the system | Entropy always increases; Heat flows from cold to hot; Work is always zero
What is an isothermal process? | A process at constant temperature | Constant pressure; Constant volume; No heat exchange
What is an adiabatic process? | A process with no heat exchange with the surroundings | Constant temperature; Constant pressure; Constant volume
What is an isobaric process? | A process at constant pressure | Constant volume; Constant temperature; No heat exchange
What is an isochoric process? | A process at constant volume | Constant pressure; Constant temperature; No heat exchange
How much work is done in an isochoric process? | Zero | PΔV; nRT; Q
Write the efficiency of a Carnot engine. | η = 1 − T₂/T₁ | η = T₂/T₁; η = 1 + T₂/T₁; η = T₁ − T₂
State the second law of thermodynamics (Kelvin–Planck). | No engine can convert all the heat it absorbs into work in a cycle. | Energy is conserved; Heat flows from cold to hot by itself; Entropy decreases
Write the equation of an adiabatic process. | PV^γ = constant | PV = constant; P/T = constant; V/T = constant
# Kinetic Theory
Write the ideal gas equation. | PV = nRT | PV = RT/n; P = nRTV; PV = nT
What is the value of R? | 8.314 J mol⁻¹ K⁻¹ | 6.022 × 10²³; 1.38 × 10⁻²³ J/K; 0.0821 J mol⁻¹ K⁻¹
Write the rms speed of gas molecules. | v_rms = √(3RT/M) | √(RT/M); √(2RT/M); 3RT/M
How does the rms speed depend on temperature? | It is proportional to √T | It is proportional to T; It is independent of T; It is proportional to T²
Write the average kinetic energy of a gas molecule. | (3/2)kT | kT; ½kT; 3kT
How many degrees of freedom does a monatomic gas molecule have? | 3 | 5; 6; 7
What is γ = Cp/Cv for a monatomic gas? | 5/3 | 7/5; 4/3; 1
State the law of equipartition of energy. | Each degree of freedom gets ½kT of energy on average. | Each molecule has kT; Energy is equal in all gases; Kinetic energy is zero
# Oscillations
What is simple harmonic motion? | Periodic motion in which acceleration is proportional to displacement and directed towards the mean position | Motion in a straight line at constant speed; Circular motion; Random motion
Write the time period of a simple pendulum. | T = 2π√(l/g) | T = 2π√(g/l); T = 2πlg; T = √(l/g)
Write the time period of a mass on a spring. | T = 2π√(m/k) | T = 2π√(k/m); T = 2πmk; T = √(m/k)
Where is the speed maximum in SHM? | At the mean position | At the extreme positions; Halfway; Everywhere equal
Where is the acceleration maximum in SHM? | At the extreme positions | At the mean position; Halfway; Nowhere
Write the total energy of a body in SHM. | ½kA² = ½mω²A² | kA; mωA; ½kA
What happens to the time period of a pendulum on the Moon? | It increases (g is smaller) | It decreases; It stays the same; It becomes zero
# Waves
Write the speed of a transverse wave on a string. | v = √(T/μ) | v = √(μ/T); v = Tμ; v = T/μ
Write Newton–Laplace's formula for the speed of sound in a gas. | v = √(γP/ρ) | v = √(P/ρ); v = γP/ρ; v = √(ρ/γP)
What is the frequency of beats? | The difference of the two frequencies, f₁ − f₂ | Their sum; Their product; Their average
Write the fundamental frequency of a string fixed at both ends. | f = v/2L | v/4L; v/L; 2v/L
Write the fundamental frequency of a pipe closed at one end. | f = v/4L | v/2L; v/L; 2v/L
Which harmonics does a closed pipe produce? | Only odd harmonics | All harmonics; Only even harmonics; No harmonics
What is the distance between a node and the next antinode? | λ/4 | λ/2; λ; 2λ
What is the Doppler effect? | The apparent change in frequency when the source or listener moves | Reflection of sound; Beats; Resonance
`);

const items = [
  imp("Motion in a Plane", 5, "Show that the path of a projectile is a parabola, and derive its time of flight, maximum height and range.", "y = x tan θ − gx²/(2u²cos²θ); T = 2u sin θ/g; H = u² sin²θ/2g; R = u² sin 2θ/g.", ["// Components: uₓ = u cos θ (constant), u_y = u sin θ (decelerating at g)", "x = (u cos θ)t, so t = x/(u cos θ)", "y = (u sin θ)t − ½gt²", "y = x tan θ − gx²/(2u²cos²θ), the equation of a parabola", "// Time of flight: y = 0 again", "T = 2u sin θ / g", "// Maximum height: vertical velocity zero", "H = u² sin²θ / 2g", "// Range: horizontal distance in time T", "∴ R = u cos θ × T = u² sin 2θ / g"], 5),
  imp("Laws of Motion", 5, "Derive the maximum safe speed of a car on a banked road with friction.", "v_max = √[rg(μ + tan θ)/(1 − μ tan θ)]", ["// Forces: weight mg, normal reaction N, friction f = μN down the slope", "Vertical: N cos θ = mg + f sin θ", "Horizontal: N sin θ + f cos θ = mv²/r", "// Divide the second by the first with f = μN", "v²/rg = (sin θ + μ cos θ)/(cos θ − μ sin θ)", "∴ v_max = √[rg(μ + tan θ)/(1 − μ tan θ)]"], 5),
  imp("Work, Energy and Power", 5, "Prove the work–energy theorem for a constant force.", "W = ½mv² − ½mu²", ["// A constant force F gives acceleration a = F/m over displacement s", "v² − u² = 2as", "Multiply by m/2: ½mv² − ½mu² = mas", "mas = Fs = W", "∴ W = ΔKE"], 3),
  imp("System of Particles and Rotational Motion", 5, "State and prove the law of conservation of angular momentum.", "When the external torque is zero, L = Iω stays constant.", ["// τ = dL/dt", "If τ_ext = 0, then dL/dt = 0", "So L = constant", "// For a rigid body", "I₁ω₁ = I₂ω₂", "∴ A diver or skater spins faster by reducing I"], 3),
  imp("Gravitation", 5, "Derive the escape speed from the surface of the Earth.", "v_e = √(2GM/R) = √(2gR) ≈ 11.2 km/s", ["// The body must have enough kinetic energy to reach infinity", "Work needed = GMm/R", "½mv_e² = GMm/R", "v_e = √(2GM/R)", "GM = gR², so v_e = √(2gR)", "∴ v_e = √(2 × 9.8 × 6.4 × 10⁶) ≈ 11.2 km/s"], 3),
  imp("Thermodynamics", 5, "Derive the work done in an isothermal expansion of an ideal gas.", "W = nRT ln(V₂/V₁)", ["// W = ∫P dV from V₁ to V₂", "For an ideal gas, P = nRT/V and T is constant", "W = nRT ∫dV/V", "W = nRT ln(V₂/V₁)", "∴ W = 2.303 nRT log(V₂/V₁)"], 3),
  imp("Oscillations", 5, "Show that the motion of a simple pendulum is simple harmonic for small angles and find its time period.", "T = 2π√(l/g)", ["// Restoring force along the arc", "F = −mg sin θ ≈ −mg θ (small θ)", "θ = x/l, so F = −(mg/l)x", "F ∝ −x: the motion is SHM with k = mg/l", "T = 2π√(m/k)", "∴ T = 2π√(l/g)"], 3),
  imp("Kinetic Theory", 4, "Derive the expression for the pressure of an ideal gas from kinetic theory.", "P = ⅓ ρ v̄² (with v̄² the mean square speed)", ["// A molecule of mass m, velocity vₓ hits a wall of a cube of side l", "Change of momentum per collision = 2mvₓ", "Collisions per second = vₓ/2l, so force = mvₓ²/l", "Total force = (m/l)Σvₓ² = (Nm/3l) v̄²", "P = F/l² = Nm v̄²/3V", "∴ P = ⅓ ρ v̄²"], 5),
  solved("Motion in a Plane", "A ball is thrown at 20 m/s at 30° to the horizontal. Find its time of flight, maximum height and range. (g = 10 m/s²)", "T = 2 s, H = 5 m, R ≈ 34.6 m", ["// Time of flight", "T = 2u sin θ/g = 2 × 20 × 0.5/10 = 2 s", "// Maximum height", "H = u² sin²θ/2g = 400 × 0.25/20 = 5 m", "// Range", "R = u² sin 2θ/g = 400 × (√3/2)/10", "∴ R = 20√3 ≈ 34.6 m"], 4),
  solved("Thermal Properties of Matter", "How much heat is needed to turn 10 g of ice at 0 °C into water at 20 °C? (L = 336 J/g, c = 4.2 J g⁻¹ K⁻¹)", "4200 J", ["// Melting the ice", "Q₁ = mL = 10 × 336 = 3360 J", "// Warming the water", "Q₂ = mcΔT = 10 × 4.2 × 20 = 840 J", "∴ Q = 3360 + 840 = 4200 J"], 3),
  unsolved("Thermodynamics", "A Carnot engine works between 500 K and 300 K. Find its efficiency and the work done if it absorbs 1000 J.", "40%; 400 J", "η = 1 − T₂/T₁; W = ηQ₁.", 3),
  unsolved("Waves", "A string of length 1 m has a wave speed of 200 m/s. Find its fundamental frequency and the frequency of the second harmonic.", "100 Hz; 200 Hz", "f₁ = v/2L and fₙ = n f₁.", 2),
];
const mcqs = [
  mcq("Motion in a Plane", "A projectile is thrown at 60°. Which other angle gives the same range?", ["30°", "45°", "120°", "15°"], 0, "Complementary angles give the same range."),
  mcq("Gravitation", "If the radius of the Earth shrank to half with the mass unchanged, g at its surface would become", ["g/2", "2g", "4g", "g/4"], 2, "g = GM/R², so halving R multiplies g by 4."),
  mcq("Kinetic Theory", "If the absolute temperature of a gas is made four times, its rms speed becomes", ["Twice", "Four times", "Half", "Sixteen times"], 0, "v_rms ∝ √T."),
];
const sheets = [
  { title: "mechanics.formulas", lines: ["// Kinematics", "v = u + at, s = ut + ½at², v² = u² + 2as", "// Projectile", "T = 2u sin θ/g, H = u² sin²θ/2g, R = u² sin 2θ/g, R_max at 45°", "// Circular motion", "a = v²/r = ω²r, F = mv²/r", "// Friction and banking", "f = μN, v_max (level) = √(μrg), tan θ = v²/rg (no friction)", "// Work and energy", "W = Fs cos θ, KE = ½mv² = p²/2m, spring PE = ½kx²", "// Rotation", "τ = Iα, L = Iω, KE = ½Iω²", "Ring MR², disc ½MR², solid sphere ⅖MR², rod about centre ML²/12", "// Gravitation", "F = Gm₁m₂/r², v_e = √(2gR), v₀ = √(gR), T² ∝ r³"] },
  { title: "matter.heat.waves", lines: ["// Elasticity and fluids", "Y = stress/strain, P + ½ρv² + ρgh = const, A₁v₁ = A₂v₂, F = 6πηrv", "// Heat", "F = (9/5)C + 32, ΔL = αLΔT, β = 2α, γ = 3α, Q = mcΔT, Q = mL", "// Thermodynamics", "ΔU = Q − W, W_iso = nRT ln(V₂/V₁), PV^γ = const, η = 1 − T₂/T₁", "// Kinetic theory", "PV = nRT, v_rms = √(3RT/M), KE = (3/2)kT, P = ⅓ρv̄²", "// Oscillations", "T = 2π√(l/g), T = 2π√(m/k), E = ½kA²", "// Waves", "v = fλ, v = √(T/μ), string f = nv/2L, closed pipe f = (2n − 1)v/4L, beats = f₁ − f₂"] },
];

export const quick = F.quick;
export default pack("xi-physics", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
