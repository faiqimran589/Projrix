"""
Seed script for PROJRIX. demonstration dataset.
Passwords are read from environment variables (SEED_STUDENT_PASSWORD, SEED_ADMIN_PASSWORD)
or generated securely at runtime — never hardcoded in source control.
"""
import os
import secrets
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import (
    Department,
    Project,
    ProjectContributor,
    ProjectImage,
    ProjectUpdate,
    Technology,
    University,
    User,
)
from app.services.email_verify import is_university_email

UNIVERSITIES_DATA = [
    ("NUST", "Islamabad", "nust.edu.pk", ["SEECS", "SMME", "SCEE", "SADA"]),
    ("FAST-NUCES", "Islamabad", "nu.edu.pk", ["CS Dept.", "EE Dept.", "AI Dept.", "SE Dept."]),
    ("COMSATS", "Islamabad", "comsats.edu.pk", ["CS Dept.", "SE Dept.", "EE Dept."]),
    ("NUTECH", "Islamabad", "nutech.edu.pk", ["CS Dept.", "CE Dept.", "ME Dept."]),
    ("LUMS", "Lahore", "lums.edu.pk", ["SBASSE CS", "SBASSE EE", "Data Science"]),
    ("UET Lahore", "Lahore", "uet.edu.pk", ["EE Dept.", "CS Dept.", "Mechatronics"]),
    ("IBA", "Karachi", "iba.edu.pk", ["SMCS", "Data Science"]),
    ("Air University", "Islamabad", "au.edu.pk", ["CS Dept.", "Cyber Security", "Avionics"]),
    ("GIKI", "Topi", "giki.edu.pk", ["FCSE", "FEE", "FME"]),
    ("PIEAS", "Islamabad", "pieas.edu.pk", ["DCIS", "DEE", "DME", "DNE"]),
    ("PUCIT", "Lahore", "pucit.edu.pk", ["CS Dept.", "IT Dept.", "SE Dept."]),
]

TECHNOLOGIES = [
    "Python", "FastAPI", "React", "Next.js", "TypeScript", "PostgreSQL",
    "TensorFlow", "PyTorch", "OpenCV", "ESP32", "Arduino", "MQTT",
    "Solidity", "Node.js", "Docker", "Tailwind CSS", "MediaPipe", "LoRa",
    "TFLite", "Flutter", "React Native", "ROS2", "SolidWorks", "Verilog", "Unity",
]

STUDENTS_DATA = [
    ("Hamza Siddiqui", "hamza.siddiqui@nutech.edu.pk", "NUTECH", "CS Dept.", "BS Computer Science", 8, "A",
     "Final-year computer science student focused on real-time computer vision and edge inference optimization.",
     "Python, OpenCV, FastAPI, PostgreSQL"),
    ("Ayesha Tariq", "ayesha.tariq@seecs.nust.edu.pk", "NUST", "SEECS", "BS Software Engineering", 6, "A",
     "Building peer-to-peer academic knowledge graphs and open courseware tools for Pakistani undergraduates.",
     "React, Next.js, Python, PostgreSQL"),
    ("Bilal Ahmed", "bilal.ahmed@uet.edu.pk", "UET Lahore", "EE Dept.", "BE Electrical Engineering", 7, "B",
     "Applying quantized neural networks to agricultural diagnostics in Punjab.",
     "Python, TensorFlow, TFLite, React"),
    ("Usman Farooq", "usman.farooq@comsats.edu.pk", "COMSATS", "CS Dept.", "BS Computer Science", 6, "A",
     "Distributed systems, verifiable campus governance, and smart contract security.",
     "Solidity, Node.js, React, TypeScript"),
    ("Saad Mansoor", "saad.mansoor@nu.edu.pk", "FAST-NUCES", "EE Dept.", "BE Electrical Engineering", 4, "B",
     "Embedded IoT and solar-grid load balancing for residential microgrids.",
     "ESP32, Arduino, MQTT, React"),
    ("Fariha Nawaz", "fariha.nawaz@giki.edu.pk", "GIKI", "FCSE", "BS Artificial Intelligence", 7, "A",
     "Clinical telemetry and low-bandwidth progressive web apps for district health units.",
     "Python, TensorFlow, ESP32, FastAPI"),
    ("Zainab Raza", "zainab.raza@lums.edu.pk", "LUMS", "SBASSE CS", "BS Computer Science", 5, "A",
     "Urdu NLP, speech synthesis, and assistive accessibility tooling.",
     "PyTorch, MediaPipe, Python, Next.js"),
    ("Omar Hayat", "omar.hayat@iba.edu.pk", "IBA", "SMCS", "BS Computer Science", 3, "B",
     "Civic data visualization and public transit analytics in Karachi.",
     "Python, PostgreSQL, React, Tailwind CSS"),
]

PROJECTS_SEED = [
    ("Smart Attendance System", "An AI-powered attendance system using face recognition technology for automated classroom verification.",
     "completed", "AI", "NUTECH", "CS Dept.", "BS Computer Science", 8, "A", "Hamza Siddiqui",
     ["Python", "OpenCV", "FastAPI", "PostgreSQL"],
     "Manual roll-call in large lecture halls consumes 10-15 minutes per session and remains vulnerable to proxy attendance.",
     "Achieve >97% multi-face recognition accuracy under varied lighting and export verified LMS logs.",
     "Low-light classroom corners caused initial false negatives before histogram equalization.",
     "Quantized ONNX inference cut per-frame latency from 1.8s to 420ms on CPU."),
    ("AI Crop Disease Detection", "Machine learning model to detect wheat and cotton crop diseases from leaf images on Android.",
     "completed", "AI", "UET Lahore", "EE Dept.", "BE Electrical Engineering", 7, "B", "Bilal Ahmed",
     ["Python", "TensorFlow", "TFLite", "React"],
     "Farmers in rural Punjab lack timely agronomic diagnostics for rust and leaf curl virus.",
     "Run offline inference on budget Android devices with <15MB model footprint.",
     "Field lighting glare and dusty leaf surfaces reduced lab-trained accuracy.",
     "Augmenting training data with synthetic shadows improved field recall by 14%."),
    ("Blockchain-Based Voting System", "Secure and transparent university council voting system using smart contracts.",
     "in_progress", "Web", "COMSATS", "CS Dept.", "BS Computer Science", 6, "A", "Usman Farooq",
     ["Solidity", "React", "Node.js", "TypeScript"],
     "Student society elections often suffer from ballot disputes and slow manual tallying.",
     "Provide verifiable, tamper-evident voting with anonymous voter receipts.",
     "Gas cost optimization when batching 2,000+ student voter registrations.",
     "Merkle tree allowlists reduced on-chain verification cost by 80%."),
    ("Smart Home Automation", "IoT-based smart home solution for remote load-shedding scheduling and solar switching.",
     "idea", "IoT", "FAST-NUCES", "EE Dept.", "BE Electrical Engineering", 4, "B", "Saad Mansoor",
     ["ESP32", "MQTT", "React", "Node.js"],
     "Frequent grid switching damages appliances when UPS and solar inverters overlap.",
     "Automate priority load shedding and real-time wattage telemetry.",
     "Calibrating non-invasive current transformers accurately below 100W.",
     "Oversampling ADC channels eliminated 50Hz noise spikes."),
    ("EduConnect", "Peer-to-peer mentorship and open courseware exchange across Pakistani campuses.",
     "completed", "Web", "NUST", "SEECS", "BS Software Engineering", 6, "A", "Ayesha Tariq",
     ["React", "Next.js", "Python", "PostgreSQL"],
     "Course notes, lab manuals, and past project insights remain siloed inside individual campus drives.",
     "Connect senior mentors with junior cohorts across 10+ universities.",
     "Moderating user-contributed PDFs without heavy server storage.",
     "Structured metadata tags increased search discovery 3x."),
    ("HealthTrack", "Low-bandwidth maternal and rural clinic telemetry dashboard for district hospitals.",
     "in_progress", "IoT", "GIKI", "FCSE", "BS Artificial Intelligence", 7, "A", "Fariha Nawaz",
     ["Python", "TensorFlow", "ESP32", "FastAPI"],
     "Basic Health Units in KP often operate on intermittent 2G/3G connectivity.",
     "Sync vitals telemetry in <4KB compressed payloads with offline queueing.",
     "Handling out-of-order timestamps when clinics reconnect after hours.",
     "Idempotent batch sync endpoints prevented duplicate vitals records."),
    ("Urdu Sign Language Pose Interpreter", "Browser-native CV pipeline translating PSL gestures into written Urdu and speech.",
     "in_progress", "AI", "LUMS", "SBASSE CS", "BS Computer Science", 5, "A", "Zainab Raza",
     ["PyTorch", "MediaPipe", "Python", "Next.js"],
     "Deaf students in university lectures rarely have access to real-time PSL interpreters.",
     "Translate 120 core academic PSL signs at 24fps in the browser.",
     "Distinguishing rapid two-handed compound signs from transitional motion.",
     "Temporal sliding-window attention reduced false triggers by 35%."),
    ("Karachi BRT Crowd Estimator", "Computer vision & GTFS feed dashboard estimating bus rapid transit station occupancy.",
     "in_progress", "Data", "IBA", "SMCS", "BS Computer Science", 3, "B", "Omar Hayat",
     ["Python", "OpenCV", "PostgreSQL", "React"],
     "Commuters lack visibility into peak-hour queue lengths at Green Line stations.",
     "Estimate platform density without storing personally identifiable video.",
     "Overhead camera angles at dusk caused shadow clustering.",
     "Background subtraction paired with head-blob counting preserved privacy."),
    ("Modular Solar-Thermal Grain Dryer", "Automated solar-thermal dehydration chamber for Swat orchard fruit preservation.",
     "completed", "IoT", "NUTECH", "ME Dept.", "BE Mechanical Engineering", 8, "A", "Hamza Siddiqui",
     ["Arduino", "SolidWorks", "Python"],
     "Up to 30% of apricot and persimmon harvests spoil due to open-air sun drying.",
     "Maintain 55C chamber airflow using PID-controlled solar vents.",
     "Humidity condensation during nighttime cooling cycles.",
     "Adding desiccant intake baffles cut drying time from 4 days to 18 hours."),
    ("Campus Bus ETA Mesh via LoRa", "Off-grid LoRaWAN telemetry beacons tracking university shuttle buses across Islamabad.",
     "in_progress", "IoT", "NUTECH", "CS Dept.", "BS Computer Science", 7, "A", "Hamza Siddiqui",
     ["ESP32", "LoRa", "FastAPI", "React"],
     "Students wait blindly at sector stops because shuttles lose cellular coverage.",
     "Broadcast GPS coordinates over 433MHz LoRa to campus gateways.",
     "Packet collisions when 6 shuttles enter the main gate simultaneously.",
     "TDMA slot offsets eliminated gateway packet loss."),
    ("Acoustic Mangrove Siltation Profiler", "Autonomous surface drifter charting tidal sediment in Indus Delta creeks.",
     "completed", "IoT", "NUST", "SMME", "BE Mechanical Engineering", 8, "A", "Ayesha Tariq",
     ["Python", "ESP32", "Arduino", "PostgreSQL"],
     "Manual bathymetric surveys in Keti Bandar creeks are expensive and infrequent.",
     "Map creek depth profiles using low-frequency sonar chirps.",
     "Biofouling on ultrasonic transducers after 72 hours in brackish water.",
     "Silicone hydrophobic coating kept signal attenuation under 3%."),
    ("Micro-Grid Load Balancing RL", "Reinforcement learning controller for off-grid hydro-solar microgrids in Gilgit.",
     "idea", "AI", "GIKI", "FEE", "BE Electrical Engineering", 6, "A", "Fariha Nawaz",
     ["Python", "PyTorch", "FastAPI"],
     "Remote valley microgrids experience voltage brownouts during winter heating peaks.",
     "Predict household demand curves and schedule battery dispatch.",
     "Limited historical meter data from rural cooperatives.",
     "Transfer learning from simulated synthetic load profiles stabilized policy training."),
    ("Urdu OCR for Historical Archives", "Document digitization pipeline for pre-partition Nastaliq manuscripts.",
     "in_progress", "AI", "COMSATS", "CS Dept.", "BS Computer Science", 7, "A", "Usman Farooq",
     ["PyTorch", "Python", "OpenCV", "React"],
     "Standard OCR engines fail on diagonal Nastaliq ligatures and aged paper bleed-through.",
     "Segment ligatures and output searchable Unicode Urdu text.",
     "Overlapping diacritics across tightly spaced lines.",
     "Line-level attention transformers outperformed character segmentation."),
    ("FPGA-Based ECG Noise Filter", "Hardware-accelerated adaptive FIR filter removing 50Hz powerline interference.",
     "completed", "IoT", "FAST-NUCES", "EE Dept.", "BE Electrical Engineering", 7, "B", "Saad Mansoor",
     ["Verilog", "Python", "Arduino"],
     "Portable ECG monitors in clinics suffer from severe 50Hz mains hum.",
     "Implement real-time LMS adaptive filtering on Artix-7 FPGA.",
     "Fixed-point quantization overflow during QRS complex peaks.",
     "Q15 arithmetic scaling preserved diagnostic ST-segment fidelity."),
    ("Campus Lost & Found Graph", "Verified university lost-item matching app using image embeddings.",
     "completed", "Mobile", "PUCIT", "CS Dept.", "BS Computer Science", 5, "A", "Bilal Ahmed",
     ["Flutter", "FastAPI", "PostgreSQL", "Python"],
     "Campus Facebook groups bury lost ID cards and laptops under unrelated posts.",
     "Match found-item photos against lost reports within 500ms.",
     "Duplicate submissions for the same item found in library halls.",
     "Perceptual hashing grouped duplicate reports cleanly."),
    ("Pakistani Signboard Translator", "Mobile AR camera app translating Urdu street signboards to English in real time.",
     "in_progress", "Mobile", "FAST-NUCES", "CS Dept.", "BS Computer Science", 6, "A", "Saad Mansoor",
     ["React Native", "TensorFlow", "TFLite", "Python"],
     "Tourists and non-Urdu speakers struggle with handwritten shop and road signs.",
     "Run on-device text detection and translation without cellular data.",
     "Curved and stylized Nastaliq fonts on neon storefronts.",
     "Fine-tuning CRAFT text detector on 3,000 Lahore street photos."),
    ("Autonomous Campus Delivery Rover", "ROS2 navigation stack for last-mile lab equipment delivery across H-12.",
     "in_progress", "IoT", "NUST", "SEECS", "BS Computer Science", 8, "A", "Ayesha Tariq",
     ["ROS2", "Python", "OpenCV", "Docker"],
     "Transporting fragile lab kits between SEECS and SMME takes manual coordination.",
     "Navigate paved campus walkways with LiDAR obstacle avoidance.",
     "Speed bumps and uneven brickwork confused wheel odometry.",
     "Fusing IMU + visual odometry stabilized localization."),
    ("Sindhi Speech-to-Text Corpus", "Open-source ASR dataset and Whisper fine-tune for Sindhi voice commands.",
     "idea", "AI", "IBA", "Data Science", "BS Computer Science", 4, "A", "Omar Hayat",
     ["PyTorch", "Python", "FastAPI", "Next.js"],
     "Regional Pakistani languages are severely underrepresented in voice assistants.",
     "Collect 50 hours of crowd-verified Sindhi academic prompts.",
     "Dialect variations between upper and lower Sindh speakers.",
     "Phonetic normalization reduced WER by 11%."),
    ("Smart Irrigation Valve Network", "Soil-moisture driven automated canal gate controller for smallholders.",
     "completed", "IoT", "UET Lahore", "Mechatronics", "BE Mechatronics", 8, "A", "Bilal Ahmed",
     ["ESP32", "MQTT", "LoRa", "React"],
     "Flood irrigation wastes up to 40% of water in canal-irrigated farms.",
     "Trigger solar-actuated valves when root-zone moisture drops below threshold.",
     "Mud accumulation jamming motorized butterfly valves.",
     "Adding torque-sensing current cutoffs prevented motor burnout."),
    ("FYP Plagiarism & Idea Checker", "Semantic similarity checker against past Pakistani university FYP abstracts.",
     "completed", "Web", "Air University", "CS Dept.", "BS Computer Science", 7, "A", "Hamza Siddiqui",
     ["Python", "FastAPI", "PostgreSQL", "Next.js"],
     "Final-year students accidentally propose duplicate projects already built in prior batches.",
     "Surface similar past capstones and suggest novel extensions.",
     "Cleaning noisy scanned PDF abstracts from older archives.",
     "TF-IDF + cosine similarity provided fast, explainable overlap scores."),
    ("CyberRange Lab Sandbox", "Containerized vulnerable web/network labs for undergraduate CTF practice.",
     "completed", "Web", "Air University", "Cyber Security", "BS Cyber Security", 6, "B", "Usman Farooq",
     ["Docker", "Python", "FastAPI", "React"],
     "Students lack safe, isolated environments to practice OWASP Top 10 exploits.",
     "Spin up per-student isolated vulnerable containers in <5 seconds.",
     "Preventing container escape and lateral network scanning.",
     "Strict seccomp profiles and isolated bridge networks secured the host."),
    ("Lahore Air Quality Forecaster", "Spatio-temporal PM2.5 smog forecasting dashboard using low-cost sensor nodes.",
     "in_progress", "Data", "PUCIT", "IT Dept.", "BS Information Technology", 6, "A", "Zainab Raza",
     ["Python", "TensorFlow", "PostgreSQL", "Tailwind CSS"],
     "Smog advisories in Lahore are reactive rather than 48-hour predictive.",
     "Combine wind-vector data with 12 campus air sensors to forecast AQI.",
     "Sensor drift during high-humidity winter fog.",
     "Humidity-compensated calibration curves restored R2 > 0.89."),
    ("Pakistani Heritage 3D Archive", "Interactive WebGL/Unity museum of Gandhara and Mughal architectural reliefs.",
     "idea", "Game", "LUMS", "Data Science", "BS Computer Science", 3, "A", "Zainab Raza",
     ["Unity", "TypeScript", "Next.js"],
     "Heritage sites face erosion while students rarely access high-res 3D scans.",
     "Publish browser-playable photogrammetry models with historical annotations.",
     "Compressing 200MB meshes for smooth mobile loading.",
     "Draco mesh compression cut payload size by 88%."),
    ("Exam Hall Seat Allocator", "Constraint-solving scheduler preventing adjacent same-course seating during finals.",
     "completed", "Web", "COMSATS", "SE Dept.", "BS Software Engineering", 5, "B", "Usman Farooq",
     ["Python", "FastAPI", "React", "PostgreSQL"],
     "Academic coordinators spend days manually assigning 3,000+ students to exam rooms.",
     "Generate conflict-free seating charts in under 3 seconds.",
     "Handling room capacity changes and special-accommodation students.",
     "Graph coloring heuristics solved 100% of test timetables."),
    ("Blind-Assist Ultrasonic Cane", "Haptic feedback walking cane with puddle and overhead obstacle alerts.",
     "completed", "IoT", "GIKI", "FME", "BE Mechanical Engineering", 5, "A", "Fariha Nawaz",
     ["Arduino", "ESP32", "SolidWorks"],
     "Standard white canes miss overhanging branches and open manholes.",
     "Provide directional vibration alerts within 1.5 meters.",
     "False triggers from rain droplets on ultrasonic sensors.",
     "Dual-pulse median filtering eliminated rain noise."),
    ("Open Lab Inventory Tracker", "QR-based oscilloscope, microcontroller, and component checkout ledger.",
     "completed", "Web", "NUTECH", "CE Dept.", "BE Civil Engineering", 4, "A", "Hamza Siddiqui",
     ["Next.js", "TypeScript", "PostgreSQL", "Tailwind CSS"],
     "Lab components go missing every semester due to paper sign-out sheets.",
     "Track borrower, return due date, and component condition in 2 clicks.",
     "Damaged paper QR stickers on soldering irons.",
     "Laser-etched anodized tags solved durability."),
    ("Urdu Children's Phonics Game", "2D educational platformer teaching Urdu haroof-e-tahajji to ages 5-8.",
     "in_progress", "Game", "PUCIT", "SE Dept.", "BS Software Engineering", 4, "B", "Ayesha Tariq",
     ["Unity", "React", "Tailwind CSS"],
     "Few interactive Urdu literacy games exist with authentic native voiceovers.",
     "Gamify letter recognition with adaptive difficulty.",
     "Balancing phoneme audio timing with touch drag-and-drop.",
     "Playtesting with 15 primary students refined hitboxes."),
    ("Solar Inverter Fault Predictor", "Anomaly detection on DC-AC inverter waveforms before MOSFET failure.",
     "idea", "Data", "UET Lahore", "CS Dept.", "BS Computer Science", 2, "A", "Bilal Ahmed",
     ["Python", "PyTorch", "FastAPI"],
     "Campus solar arrays lose weeks of generation waiting on reactive repairs.",
     "Flag harmonic distortion anomalies 48 hours before trip.",
     "Acquiring labeled failure waveforms safely.",
     "Generated synthetic fault injections in Simulink for pre-training."),
    ("Student Carpool Matcher", "University-email-verified daily commute carpool matcher for Islamabad & Rawalpindi.",
     "in_progress", "Mobile", "NUST", "SCEE", "BS Computer Science", 2, "B", "Ayesha Tariq",
     ["Flutter", "FastAPI", "PostgreSQL"],
     "Students spend hours on expensive ride-hailing apps along identical Kashmir Highway routes.",
     "Match verified students by timetable and sector pickup.",
     "Ensuring trust and safety for first-time carpoolers.",
     "Restricting signups to .edu.pk domains boosted adoption."),
    ("Low-Cost Prosthetic Myoelectric Hand", "3D-printed EMG-controlled bionic hand under PKR 25,000.",
     "completed", "IoT", "GIKI", "FME", "BE Mechanical Engineering", 8, "A", "Fariha Nawaz",
     ["Arduino", "SolidWorks", "Python"],
     "Imported myoelectric prosthetics cost over PKR 1.5M, out of reach for most patients.",
     "Achieve 4-grip EMG gesture control using locally sourced servos.",
     "Sweat interference on surface EMG electrodes.",
     "Dry-electrode differential amplification stabilized grip triggers."),
]


def seed() -> None:
    db: Session = SessionLocal()
    try:
        if db.query(University).count() > 0:
            print("Database already seeded. Skipping.")
            return

        settings = get_settings()
        student_pw = settings.SEED_STUDENT_PASSWORD or os.environ.get("SEED_STUDENT_PASSWORD") or secrets.token_urlsafe(16)
        admin_pw = settings.SEED_ADMIN_PASSWORD or os.environ.get("SEED_ADMIN_PASSWORD") or secrets.token_urlsafe(16)

        uni_map = {}
        dept_map = {}
        for name, city, domain, depts in UNIVERSITIES_DATA:
            u = University(name=name, city=city, email_domain=domain)
            db.add(u)
            db.flush()
            uni_map[name] = u
            for d_name in depts:
                d = Department(name=d_name, university_id=u.id)
                db.add(d)
                db.flush()
                dept_map[(name, d_name)] = d

        tech_map = {}
        for t_name in TECHNOLOGIES:
            t = Technology(name=t_name)
            db.add(t)
            db.flush()
            tech_map[t_name] = t

        admin_user = User(
            email="admin@projrix.edu.pk",
            password_hash=hash_password(admin_pw),
            auth_provider="password",
            full_name="PROJRIX Moderator",
            university_id=uni_map["NUST"].id,
            department_id=dept_map[("NUST", "SEECS")].id,
            degree_program="BS Computer Science",
            semester=8,
            section="A",
            is_university_email_verified=True,
            role="admin",
            profile_completed=True,
        )
        db.add(admin_user)

        student_map = {}
        for full_name, email, uni_name, dept_name, deg, sem, sec, bio, skills in STUDENTS_DATA:
            u = User(
                email=email,
                password_hash=hash_password(student_pw),
                auth_provider="password",
                full_name=full_name,
                university_id=uni_map[uni_name].id,
                department_id=dept_map[(uni_name, dept_name)].id,
                degree_program=deg,
                semester=sem,
                section=sec,
                bio=bio,
                skills=skills,
                github_url="https://github.com",
                linkedin_url="https://linkedin.com",
                is_university_email_verified=is_university_email(email, db),
                role="student",
                profile_completed=True,
            )
            db.add(u)
            db.flush()
            student_map[full_name] = u

        for idx, item in enumerate(PROJECTS_SEED):
            (
                title, short_desc, status_val, cat, uni_name, dept_name, deg, sem, sec,
                owner_name, techs, problem, objectives, challenges, learnings
            ) = item
            owner = student_map[owner_name]
            p = Project(
                owner_id=owner.id,
                title=title,
                short_description=short_desc[:160],
                description=f"{short_desc} Built as an academic demonstration project at {uni_name} ({dept_name}) during Semester {sem}.",
                problem_statement=problem,
                objectives=objectives,
                challenges=challenges,
                learnings=learnings,
                status=status_val,
                category=cat,
                university_id=uni_map[uni_name].id,
                department_id=dept_map[(uni_name, dept_name)].id,
                degree_program=deg,
                semester=sem,
                section=sec,
                github_url="https://github.com",
                demo_video_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ" if idx % 3 == 0 else None,
                view_count=120 + (30 - idx) * 43,
            )
            p.technologies = [tech_map[t] for t in techs if t in tech_map]
            db.add(p)
            db.flush()

            db.add(
                ProjectContributor(
                    project_id=p.id,
                    user_id=owner.id,
                    name=owner.full_name,
                    role="Lead Developer",
                )
            )
            if idx % 2 == 0:
                db.add(
                    ProjectContributor(
                        project_id=p.id,
                        user_id=None,
                        name="Zainab Raza" if owner_name != "Zainab Raza" else "Ayesha Tariq",
                        role="Research & UI",
                    )
                )
            if idx < 6:
                db.add(
                    ProjectUpdate(
                        project_id=p.id,
                        title="Milestone 1: Architecture & Prototype",
                        body="Completed initial system architecture, database schema, and hardware/model benchmark testing.",
                    )
                )
                db.add(
                    ProjectUpdate(
                        project_id=p.id,
                        title="Milestone 2: Campus Field Testing",
                        body="Validated end-to-end workflow with faculty and student peers; documented findings.",
                    )
                )
                db.add(
                    ProjectImage(
                        project_id=p.id,
                        url="https://placehold.co/1200x720/171717/F5F1E9?text=PROJRIX.+Demo+Preview",
                        caption="System overview (Demonstration placeholder)",
                        position=0,
                    )
                )

        db.commit()
        print(f"Seeded {len(UNIVERSITIES_DATA)} universities, {len(STUDENTS_DATA)} students, {len(PROJECTS_SEED)} projects.")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
