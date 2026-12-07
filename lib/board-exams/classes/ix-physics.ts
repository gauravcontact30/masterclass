import { facts } from "../facts";
import { imp, mcq, pack, solved, unsolved } from "../types";

/* Class 9 Physics (2026-12-07): the physics chapters of Class 9 Science (NCERT, u c) and ICSE Physics (i). */
const F = facts("ix-physics", `
# Measurements and Experimentation @i
What is the SI unit of length? | Metre | Centimetre; Foot; Kilometre
What is the least count of a vernier callipers with 10 vernier divisions equal to 9 main-scale divisions of 1 mm? | 0.1 mm | 1 mm; 0.01 mm; 0.9 mm | LC = 1 MSD − 1 VSD = 1 − 0.9 = 0.1 mm.
What is the least count of a screw gauge with pitch 1 mm and 100 circular divisions? | 0.01 mm | 0.1 mm; 1 mm; 0.001 mm | LC = pitch / number of divisions.
What is the time period of a simple pendulum proportional to? | The square root of its length | Its length; Its mass; The square of its length | T = 2π√(l/g).
What is a seconds pendulum? | A pendulum with a time period of 2 s | One with a period of 1 s; One that swings 60 times a minute; One with a length of 1 cm
# Motion
What is the SI unit of velocity? | m/s | m/s²; km; N
What is the difference between distance and displacement? | Distance is the length of the path; displacement is the shortest straight-line distance from start to end, with direction. | They are always equal; Displacement is always greater; Distance has a direction
Can displacement be zero when distance is not? | Yes, when the body returns to its starting point. | No, never; Only for a body at rest; Only in circular motion with no distance
What is acceleration? | The rate of change of velocity | The rate of change of distance; Speed per kilometre; The total distance divided by time
What is the SI unit of acceleration? | m/s² | m/s; N; m²/s
What does the slope of a distance–time graph give? | Speed | Acceleration; Distance; Force
What does the slope of a velocity–time graph give? | Acceleration | Speed; Displacement; Momentum
What does the area under a velocity–time graph give? | Displacement | Acceleration; Speed; Force
Write the first equation of motion. | v = u + at | s = ut + ½at²; v² = u² + 2as; s = vt
Write the second equation of motion. | s = ut + ½at² | v = u + at; v² = u² + 2as; s = ½(u + v)
Write the third equation of motion. | v² = u² + 2as | v = u + at; s = ut + ½at²; v² = u² − at
What kind of motion is uniform circular motion? | Accelerated motion, because the direction of velocity keeps changing | Uniform velocity; Motion with no acceleration; Rest
Write the speed of a body in uniform circular motion. | v = 2πr / T | v = πr²/T; v = r/T; v = 2r/T
What is a negative acceleration called? | Retardation (deceleration) | Inertia; Momentum; Impulse
# Force and Laws of Motion
State Newton's first law of motion. | A body stays at rest or in uniform motion in a straight line unless an unbalanced force acts on it. | Force equals mass times acceleration; Every action has an equal and opposite reaction; Momentum is always zero
What is inertia? | The tendency of a body to resist a change in its state of rest or motion | The force of gravity; The speed of a body; The weight of a body
What is the measure of inertia? | Mass | Weight; Velocity; Volume
State Newton's second law of motion. | The rate of change of momentum is proportional to the applied force and takes place in its direction: F = ma. | A body at rest stays at rest; Action equals reaction; Energy is conserved
State Newton's third law of motion. | To every action there is an equal and opposite reaction, acting on different bodies. | F = ma; Bodies resist change; Momentum is lost in collisions
What is momentum? | The product of mass and velocity, p = mv | The product of mass and acceleration; Force per unit area; Mass per unit volume
What is the SI unit of momentum? | kg m/s | N; kg m/s²; J
What is the SI unit of force? | Newton (N) | Joule; Watt; Pascal
Define 1 newton. | The force that gives a 1 kg mass an acceleration of 1 m/s² | The weight of 1 kg; The force that moves 1 kg by 1 m; 1 kg m/s
State the law of conservation of momentum. | The total momentum of an isolated system stays constant. | Momentum always increases; Momentum is always zero; Force is conserved
Why does a gun recoil when fired? | The bullet gains forward momentum, so the gun gains equal momentum backwards. | Air pushes it; Gravity acts on it; Friction stops it
Why do we fall forward when a moving bus stops suddenly? | Inertia of motion: the upper body keeps moving. | Inertia of rest; Gravity; Air resistance
What is impulse? | Force × time, equal to the change in momentum | Mass × velocity; Force × distance; Mass × acceleration
# Gravitation
State Newton's universal law of gravitation. | Every two bodies attract each other with a force proportional to the product of their masses and inversely proportional to the square of the distance between them. | Bodies repel each other; The force depends only on one mass; The force is proportional to the distance
What is the value of G? | 6.67 × 10⁻¹¹ N m² kg⁻² | 9.8 m/s²; 6.67 × 10¹¹ N m² kg⁻²; 3 × 10⁸ m/s
What is the value of g on the Earth's surface? | 9.8 m/s² | 6.67 m/s²; 1.6 m/s²; 98 m/s²
If the distance between two bodies is doubled, the gravitational force becomes | One-fourth | Half; Double; Four times
How does g on the Moon compare with g on the Earth? | About one-sixth | Six times; The same; Half
What is the difference between mass and weight? | Mass is the quantity of matter (kg) and is constant; weight is the force of gravity on it (N) and changes from place to place. | They are the same; Weight is constant; Mass is measured in newtons
Where is the value of g greatest on the Earth? | At the poles | At the equator; At the centre of the Earth; On a mountain top
What is free fall? | Motion of a body under gravity alone | Motion with constant speed; Motion on a horizontal road; Motion in a circle
Do a feather and a coin fall together in a vacuum? | Yes, with the same acceleration g | No, the coin falls first; No, the feather falls first; They float
# Fluids: Pressure and Upthrust
What is thrust? | The force acting perpendicular to a surface | Force per unit area; Mass per unit volume; Weight of a liquid
What is pressure? | Thrust per unit area, P = F/A | Force × area; Mass per unit volume; Force × distance
What is the SI unit of pressure? | Pascal (N/m²) | Newton; Joule; Watt
Why are school bag straps made wide? | A larger area reduces the pressure on the shoulders. | To increase the pressure; To look better; To reduce the weight
Write the pressure at a depth h in a liquid of density ρ. | P = hρg | P = h/ρg; P = ρ/hg; P = hg/ρ
State Archimedes' principle. | A body wholly or partly immersed in a fluid experiences an upthrust equal to the weight of the fluid it displaces. | Pressure is transmitted equally; Every body floats; Upthrust equals the weight of the body always
When does a body float in a liquid? | When its density is less than the density of the liquid | When it is heavy; When its density is more; Always
What is relative density? | Density of a substance ÷ density of water | Mass ÷ volume; Density × g; Density of water ÷ density of the substance
What is the unit of relative density? | It has no unit | kg/m³; g/cm³; N/m²
What is the normal atmospheric pressure? | About 1.013 × 10⁵ Pa (76 cm of mercury) | 9.8 Pa; 1 Pa; 10 cm of mercury
State Pascal's law. | Pressure applied to an enclosed liquid is transmitted equally in all directions. | Pressure acts only downwards; Liquids are compressible; Upthrust is zero
Why does a ship float but an iron nail sink? | The ship's hollow shape displaces water weighing as much as the ship. | The ship is lighter than a nail; Iron floats in sea water; The nail has no density
# Work and Energy
When is work said to be done? | When a force moves its point of application in the direction of the force | When a force is applied; When a body is at rest; When energy is stored
Write the formula for work. | W = F × s | W = F/s; W = mgh²; W = F + s
What is the SI unit of work? | Joule | Newton; Watt; Pascal
Is work done when a coolie carries a load on his head and walks on a level road? | No work against gravity, since the force is vertical and the motion horizontal. | Yes, a lot of work; Only on stairs; Negative work always
Write the formula for kinetic energy. | KE = ½mv² | KE = mgh; KE = mv; KE = ½mv
Write the formula for potential energy at height h. | PE = mgh | PE = ½mv²; PE = mg/h; PE = mh
State the law of conservation of energy. | Energy can neither be created nor destroyed; it only changes from one form to another. | Energy is always lost; Energy is created by machines; Energy equals momentum
What is power? | The rate of doing work, P = W/t | Work × time; Force × distance; Energy × time
What is the SI unit of power? | Watt | Joule; Newton; Horsepower only
What is 1 kilowatt hour (kWh) in joules? | 3.6 × 10⁶ J | 1000 J; 3600 J; 3.6 × 10³ J
If the velocity of a body is doubled, its kinetic energy becomes | Four times | Double; Half; The same
What energy change happens in a stretched bow when the arrow is released? | Potential energy changes to kinetic energy | Kinetic to potential; Heat to light; Chemical to electrical
How many watts make one horsepower? | 746 W | 1000 W; 100 W; 500 W
# Sound
What type of wave is sound in air? | Longitudinal | Transverse; Electromagnetic; Surface
Can sound travel through a vacuum? | No, it needs a medium | Yes; Only at night; Only in space
What is the speed of sound in air at room temperature? | About 343 m/s | 3 × 10⁸ m/s; 1500 m/s; 34 m/s
In which medium does sound travel fastest? | Solids | Gases; Liquids; Vacuum
Write the relation between speed, frequency and wavelength. | v = fλ | v = f/λ; v = λ/f; v = f + λ
What is the audible range of human hearing? | 20 Hz to 20 kHz | 2 Hz to 2 kHz; 20 kHz to 200 kHz; 200 Hz to 2000 Hz
What is ultrasound? | Sound of frequency above 20 kHz | Below 20 Hz; Between 20 Hz and 20 kHz; Very loud sound
What is infrasound? | Sound of frequency below 20 Hz | Above 20 kHz; Between 20 Hz and 20 kHz; Very soft sound
What decides the pitch of a sound? | Frequency | Amplitude; Speed; Wavelength alone
What decides the loudness of a sound? | Amplitude | Frequency; Pitch; Speed
What is the minimum distance for a clear echo in air (speed 344 m/s)? | About 17.2 m | 1.72 m; 172 m; 34.4 m | The echo must return after at least 0.1 s: 344 × 0.1 / 2 = 17.2 m.
What is SONAR used for? | Finding the depth of the sea and locating underwater objects using ultrasound | Measuring temperature; Producing light; Measuring air pressure
What is reverberation? | The persistence of sound in a hall due to repeated reflections | A single echo; Sound in a vacuum; Ultrasound
What are compressions in a sound wave? | Regions of high pressure and density | Regions of low pressure; The highest points of a transverse wave; Regions of no particles
# Heat and Energy @i
What is the SI unit of heat? | Joule | Calorie only; Kelvin; Watt
How is heat transferred through a solid? | Conduction | Convection; Radiation; Evaporation
How does heat reach the Earth from the Sun? | Radiation | Conduction; Convection; Reflection
Which gas is the main cause of the greenhouse effect? | Carbon dioxide | Oxygen; Nitrogen; Helium
Convert 27 °C to kelvin. | 300 K | 273 K; 246 K; 327 K
# Light: Reflection at Plane Surfaces @i
State the laws of reflection. | The angle of incidence equals the angle of reflection, and the incident ray, reflected ray and normal lie in one plane. | The angle of reflection is double; Light bends towards the normal; The normal is parallel to the mirror
What is the size of the image in a plane mirror? | The same size as the object | Larger; Smaller; Twice the size
How many images are formed by two mirrors inclined at 60°? | 5 | 6; 4; 3 | n = 360/θ − 1 = 6 − 1 = 5.
What is lateral inversion? | Left appears as right in a mirror image | The image is upside down; The image is larger; The image is coloured
# Current Electricity and Magnetism @i
State Ohm's law. | V = IR, at constant temperature | V = I/R; I = VR; R = VI
What is the SI unit of electric current? | Ampere | Volt; Ohm; Coulomb
What is the SI unit of resistance? | Ohm | Volt; Ampere; Watt
Like magnetic poles | Repel each other | Attract each other; Have no effect; Cancel each other
What is an electromagnet? | A soft iron core that becomes a magnet when current flows in the coil around it | A permanent magnet; A magnet made of copper; A natural magnet
`);

const items = [
  imp("Motion", 5, "Derive v = u + at graphically.", "v = u + at", ["// Velocity–time graph of uniform acceleration: velocity u at A (t = 0) rises to v at B (time t)", "Slope of the graph = acceleration", "a = (v − u)/t", "// Rearrange", "at = v − u", "∴ v = u + at"], 3),
  imp("Motion", 5, "Derive s = ut + ½at² using the velocity–time graph.", "s = ut + ½at²", ["// Displacement = area under the v–t graph between 0 and t", "Area = area of rectangle + area of triangle", "Rectangle = u × t", "Triangle = ½ × t × (v − u) = ½ × t × at", "// Add the two areas", "∴ s = ut + ½at²"], 4),
  imp("Motion", 4, "Derive v² = u² + 2as.", "v² = u² + 2as", ["// Displacement = area of the trapezium under the v–t graph", "s = ½(u + v)t", "From v = u + at: t = (v − u)/a", "s = ½(u + v)(v − u)/a", "2as = v² − u²", "∴ v² = u² + 2as"], 3),
  imp("Force and Laws of Motion", 5, "Derive F = ma from Newton's second law.", "F = ma", ["// Momentum changes from mu to mv in time t", "Rate of change of momentum = (mv − mu)/t", "F ∝ m(v − u)/t", "(v − u)/t = a", "F ∝ ma, so F = kma", "// The newton is defined so that k = 1", "∴ F = ma"], 3),
  imp("Force and Laws of Motion", 5, "State and prove the law of conservation of momentum.", "In a collision, total momentum before = total momentum after.", ["// Balls A (m₁, u₁) and B (m₂, u₂) collide for time t and move with v₁ and v₂", "Force on A by B: F_AB = m₁(v₁ − u₁)/t", "Force on B by A: F_BA = m₂(v₂ − u₂)/t", "// Newton's third law", "F_AB = −F_BA", "m₁(v₁ − u₁) = −m₂(v₂ − u₂)", "∴ m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"], 4),
  imp("Work and Energy", 5, "Show that the kinetic energy of a body of mass m moving with velocity v is ½mv².", "KE = ½mv²", ["// A force F accelerates the body from rest (u = 0) to v over distance s", "W = F × s = ma × s", "From v² = u² + 2as with u = 0: s = v²/2a", "W = ma × v²/2a", "// The work done is stored as kinetic energy", "∴ KE = ½mv²"], 3),
  imp("Work and Energy", 4, "Show that mechanical energy is conserved for a freely falling body.", "PE + KE = mgh at every point.", ["// A body of mass m falls from height h", "At the top: PE = mgh, KE = 0, total = mgh", "After falling x: PE = mg(h − x), v² = 2gx so KE = mgx", "Total = mg(h − x) + mgx = mgh", "Just before the ground: PE = 0, KE = ½m(2gh) = mgh", "∴ Total energy stays mgh"], 4),
  imp("Gravitation", 4, "How does the weight of a body on the Moon compare with its weight on the Earth?", "About one-sixth of its weight on the Earth.", ["// W = mg; the mass m is the same everywhere", "g on the Moon ≈ 1.63 m/s², g on the Earth ≈ 9.8 m/s²", "W_moon / W_earth = 1.63 / 9.8", "∴ W_moon ≈ ⅙ W_earth"], 2),
  solved("Motion", "A car starts from rest and reaches 20 m/s in 5 s. Find its acceleration and the distance it covers.", "a = 4 m/s², s = 50 m", ["// u = 0, v = 20 m/s, t = 5 s", "a = (v − u)/t = 20/5 = 4 m/s²", "s = ut + ½at²", "s = 0 + ½ × 4 × 25", "∴ s = 50 m"], 3),
  solved("Fluids: Pressure and Upthrust", "A block of mass 50 kg rests on a face 0.5 m × 0.2 m. Find the pressure it exerts. (g = 10 m/s²)", "5000 Pa", ["// Thrust = weight", "F = mg = 50 × 10 = 500 N", "A = 0.5 × 0.2 = 0.1 m²", "P = F/A = 500/0.1", "∴ P = 5000 Pa"], 3),
  solved("Sound", "A sound wave has frequency 2 kHz and wavelength 35 cm. How long does it take to travel 1.5 km?", "≈ 2.14 s", ["// Speed", "v = fλ = 2000 × 0.35 = 700 m/s", "// Time", "t = distance / speed = 1500 / 700", "∴ t ≈ 2.14 s"], 3),
  unsolved("Work and Energy", "A 60 kg boy climbs 15 steps of 20 cm each in 10 s. Find his power. (g = 10 m/s²)", "180 W", "Height = 15 × 0.2 = 3 m; work = mgh; power = work ÷ time.", 3),
  unsolved("Gravitation", "A stone is dropped from a 45 m tower. How long does it take to reach the ground, and with what speed? (g = 10 m/s²)", "3 s; 30 m/s", "Use s = ½gt² for the time and v = gt for the speed.", 3),
];
const mcqs = [
  mcq("Force and Laws of Motion", "A 2 kg ball moving at 5 m/s has momentum", ["2.5 kg m/s", "10 kg m/s", "7 kg m/s", "25 kg m/s"], 1, "p = mv = 2 × 5 = 10 kg m/s."),
  mcq("Work and Energy", "The kinetic energy of a 4 kg body moving at 3 m/s is", ["12 J", "18 J", "36 J", "6 J"], 1, "KE = ½ × 4 × 9 = 18 J."),
  mcq("Sound", "An echo is heard 2 s after a shout from a cliff. If sound travels at 340 m/s, the cliff is", ["680 m away", "340 m away", "170 m away", "1360 m away"], 1, "The sound goes and returns: d = 340 × 2 / 2 = 340 m."),
];
const sheets = [
  { title: "motion.equations", lines: ["// Uniformly accelerated motion", "v = u + at", "s = ut + ½at²", "v² = u² + 2as", "s = ½(u + v)t", "// Graphs", "slope of s–t = velocity, slope of v–t = acceleration", "area under v–t = displacement", "// Circular motion", "v = 2πr / T"] },
  { title: "force.energy.sound", lines: ["// Force and momentum", "p = mv, F = ma = (mv − mu)/t", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂", "// Gravitation", "F = Gm₁m₂/r², G = 6.67 × 10⁻¹¹ N m² kg⁻²", "W = mg, g = 9.8 m/s², g_moon ≈ g/6", "// Pressure", "P = F/A, P = hρg, RD = ρ/ρ_water", "// Work, energy, power", "W = Fs, KE = ½mv², PE = mgh, P = W/t", "1 kWh = 3.6 × 10⁶ J, 1 hp = 746 W", "// Sound", "v = fλ, T = 1/f, echo: 2d = vt"] },
];

export const quick = F.quick;
export default pack("ix-physics", [...items, ...F.items], [...mcqs, ...F.mcqs], sheets);
