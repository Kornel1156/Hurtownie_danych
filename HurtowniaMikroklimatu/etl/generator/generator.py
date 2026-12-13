from faker import Faker
import pandas as pd
import random
import math
from datetime import datetime, timedelta
from pathlib import Path

fake = Faker("pl_PL")

Faker.seed(42)
random.seed(42)